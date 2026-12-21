import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const RASTER_IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mkv", ".mov", ".avi"]);
const AUDIO_EXTENSIONS = new Set([".flac", ".mp3", ".wav", ".opus", ".ogg", ".m4a"]);
const MESH_EXTENSIONS = new Set([".glb", ".gltf", ".ply", ".obj", ".stl", ".fbx"]);
const TEXT_EXTENSIONS = new Set([".txt", ".srt", ".vtt", ".json", ".md"]);

export function buildAuthHeaders(apiKey) {
  return apiKey ? { Authorization: `Bearer ${apiKey}` } : {};
}

export function isRasterImageExt(ext) {
  return RASTER_IMAGE_EXTENSIONS.has(String(ext || "").toLowerCase());
}

export function inferMediaKind(filename) {
  const ext = path.extname(String(filename || "")).toLowerCase();
  if (VIDEO_EXTENSIONS.has(ext)) return "video";
  if (AUDIO_EXTENSIONS.has(ext)) return "audio";
  if (MESH_EXTENSIONS.has(ext)) return "3d";
  if (TEXT_EXTENSIONS.has(ext)) return "text";
  if (RASTER_IMAGE_EXTENSIONS.has(ext)) return "image";
  return "binary";
}

/**
 * Uploads any input media file (image, video, audio, mask, or 3D mesh) to ComfyUI's
 * input directory via POST /upload/image.
 * For 3D meshes loaded by Load3DAdvanced, pass subfolder "3d/comfyui-api-client".
 */
export async function uploadMediaFile(api, filePath, apiKey, subfolder = "comfyui-api-client") {
  const fileBuffer = await fs.readFile(filePath);
  const fileName = path.basename(filePath);
  const formData = new FormData();

  formData.append("image", new Blob([fileBuffer]), fileName);
  formData.append("type", "input");
  formData.append("subfolder", subfolder);
  formData.append("overwrite", "true");

  const response = await fetch(`${api}/upload/image`, {
    method: "POST",
    headers: buildAuthHeaders(apiKey),
    body: formData,
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(
      `Failed to upload media "${filePath}", HTTP ${response.status}${body ? ` - ${body}` : ""}`,
    );
  }

  const payload = await response.json();
  return payload.subfolder
    ? `${payload.subfolder}/${payload.name}`
    : payload.name;
}

/**
 * Extracts saved output artifacts from ComfyUI /history/{promptId}.
 * Handles SaveImage, SaveImageAdvanced, SaveVideo (returned under images+animated or videos/gifs),
 * SaveAudio / SaveAudioAdvanced (audio), SaveGLB / Save3DAdvanced (3d), and inline text outputs
 * (PreviewAny / ShowText / ASR / Vision-LLM text arrays).
 */
export async function getOutputsFromHistory(api, promptId, apiKey) {
  const historyResponse = await fetch(`${api}/history/${promptId}`, {
    headers: buildAuthHeaders(apiKey),
  });

  if (!historyResponse.ok) {
    throw new Error(
      `Failed to read history for ${promptId}, HTTP ${historyResponse.status}`,
    );
  }

  const history = await historyResponse.json();
  const outputs = history?.[promptId]?.outputs;

  if (!outputs) {
    return [];
  }

  const collected = [];
  const tempFallback = [];
  const textCollected = [];

  for (const [nodeId, nodeOut] of Object.entries(outputs)) {
    if (!nodeOut || typeof nodeOut !== "object") continue;

    const bucketKeys = ["3d", "audio", "videos", "gifs", "images"];
    for (const key of bucketKeys) {
      const list = nodeOut[key];
      if (!Array.isArray(list)) continue;
      for (const entry of list) {
        if (!entry?.filename) continue;
        const record = {
          nodeId,
          bucket: key,
          filename: entry.filename,
          subfolder: entry.subfolder ?? "",
          type: entry.type ?? "output",
          kind: key === "3d" ? "3d" : key === "audio" ? "audio" : inferMediaKind(entry.filename),
        };
        if (record.type === "output") {
          collected.push(record);
        } else {
          tempFallback.push(record);
        }
      }
    }

    for (const textKey of ["text", "strings", "string", "subtitles"]) {
      const val = nodeOut[textKey];
      if (val == null) continue;
      const parts = Array.isArray(val) ? val : [val];
      let joined = parts
        .filter((v) => v != null && String(v).length > 0)
        .map((v) => String(v))
        .join("\n");
      // Unwrap FasterWhisperToSubtitle's JSON-serialized [subtitleText, ".srt"|".vtt"] pair
      if (joined.startsWith("[")) {
        try {
          const parsed = JSON.parse(joined);
          if (
            Array.isArray(parsed) &&
            parsed.length === 2 &&
            typeof parsed[0] === "string" &&
            (parsed[1] === ".srt" || parsed[1] === ".vtt")
          ) {
            joined = parsed[0];
          }
        } catch {
          // Not JSON; keep raw text
        }
      }
      if (joined.length > 0) {
        const looksSrt = /^\s*1\r?\n\d{2}:\d{2}:\d{2},\d{3}\s*-->\s*\d{2}:\d{2}:\d{2},\d{3}/m.test(joined);
        textCollected.push({
          nodeId,
          bucket: textKey,
          filename: looksSrt ? "output.srt" : "output.txt",
          subfolder: "",
          type: "output",
          kind: "text",
          inlineText: joined,
        });
      }
    }
  }

  if (collected.length > 0) return [...collected, ...textCollected];
  if (textCollected.length > 0) return textCollected;
  return tempFallback;
}

export async function downloadArtifactBuffer(api, artifact, apiKey) {
  if (artifact.inlineText != null) {
    return Buffer.from(artifact.inlineText, "utf8");
  }
  const viewParams = new URLSearchParams({
    filename: artifact.filename,
    type: artifact.type ?? "output",
  });
  if (artifact.subfolder) {
    viewParams.set("subfolder", artifact.subfolder);
  }

  const response = await fetch(`${api}/view?${viewParams.toString()}`, {
    headers: buildAuthHeaders(apiKey),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to download artifact "${artifact.filename}", HTTP ${response.status}`,
    );
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function saveArtifactBuffer(buffer, outputPath, { artifactKind, imageQuality = 95 }) {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  const targetExt = path.extname(outputPath).toLowerCase();

  // Only pass raster images through Sharp when converting format; write PNG and all
  // video / audio / 3D / binary artifacts directly byte-for-byte.
  if (artifactKind === "image" && targetExt !== ".png" && isRasterImageExt(targetExt)) {
    switch (targetExt) {
      case ".gif":
        await sharp(buffer).gif().toFile(outputPath);
        return "GIF";
      case ".webp":
        await sharp(buffer).webp({ quality: imageQuality }).toFile(outputPath);
        return `WebP (${imageQuality}%)`;
      case ".jpg":
      case ".jpeg":
        await sharp(buffer).jpeg({ quality: imageQuality }).toFile(outputPath);
        return `JPG (${imageQuality}%)`;
    }
  }

  await fs.writeFile(outputPath, buffer);
  return targetExt.replace(".", "").toUpperCase() || "RAW";
}
