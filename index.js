import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { argv } from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import WebSocket from "ws";
import { applyLoras, normalizeLoraList } from "./lib/lora.js";
import {
  buildAuthHeaders,
  downloadArtifactBuffer,
  getOutputsFromHistory,
  saveArtifactBuffer,
  uploadMediaFile,
} from "./lib/media.js";
import { applySeamlessTiling, normalizeTilingMode } from "./lib/seamless.js";
import {
  listAvailableWorkflows,
  listSeamlessSupportedWorkflows,
} from "./lib/workflows.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKFLOWS_DIR = path.join(__dirname, "workflows");

const COMFY_URL = "http://127.0.0.1:8188";
const OUTPUT_DIR = "output";
const UPLOAD_SUBFOLDER = "comfyui-api-client";
const UPLOAD_3D_SUBFOLDER = "3d/comfyui-api-client";

const DEFAULT_STEPS = 30;
const DEFAULT_CFG = 4.0;
const DEFAULT_WIDTH = 1024;
const DEFAULT_HEIGHT = 1024;
const DEFAULT_IMAGE_QUALITY = 95;

const SUPPORTED_OPTIONS = Object.freeze([
  "api",
  "api-key",
  "cfg",
  "creativity",
  "duration",
  "expand",
  "fps",
  "frames",
  "height",
  "image-quality",
  "input",
  "language",
  "list",
  "lora",
  "lyrics",
  "max-tokens",
  "multiplier",
  "output",
  "ref-text",
  "resolution",
  "scale",
  "seed",
  "speaker",
  "steps",
  "system-prompt",
  "tiling",
  "timeout",
  "voice",
  "width",
  "workflow",
]);

const REPEATABLE_OPTIONS = new Set(["lora"]);

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replaceAll(/\s+/g, "-")
    .replaceAll(/[^\w-]+/g, "")
    .replaceAll(/-{2,}/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

function parseIntOrDefault(value, defaultValue) {
  if (value == null || value === "") return defaultValue;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? defaultValue : parsed;
}

function parseFloatOrDefault(value, defaultValue) {
  if (value == null || value === "") return defaultValue;
  const parsed = Number.parseFloat(value);
  return Number.isNaN(parsed) ? defaultValue : parsed;
}

function kebabToCamelCase(str) {
  return str.replaceAll(/-([a-z])/g, (_, p1) => p1.toUpperCase());
}

function toWebSocketUrl(httpUrl) {
  const url = new URL(httpUrl);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = "/ws";
  return url.toString();
}

function resolveInputPath(fileArg, inputFilePath) {
  if (path.isAbsolute(fileArg)) return fileArg;
  const relativeToInputDir = path.resolve(path.dirname(inputFilePath), fileArg);
  if (existsSync(relativeToInputDir)) return relativeToInputDir;
  return path.resolve(process.cwd(), fileArg);
}

function createComfyWebSocket(api, clientId, apiKey) {
  const wsUrl = toWebSocketUrl(api);
  const url = `${wsUrl}?clientId=${encodeURIComponent(clientId)}`;
  return new WebSocket(url, { headers: buildAuthHeaders(apiKey) });
}

function closeWebSocket(ws) {
  return new Promise((resolve) => {
    if (!ws || ws.readyState === WebSocket.CLOSED) {
      resolve();
      return;
    }
    if (ws.readyState === WebSocket.CLOSING) {
      ws.once("close", () => resolve());
      return;
    }
    const timeoutId = setTimeout(() => resolve(), 1000);
    ws.once("close", () => {
      clearTimeout(timeoutId);
      resolve();
    });
    ws.close(1000, "Job completed");
  });
}

function parseWebSocketMessage(raw) {
  if (typeof raw === "string") return raw;
  if (raw instanceof Buffer) return raw.toString("utf8");
  if (Array.isArray(raw)) return Buffer.concat(raw).toString("utf8");
  return null;
}

function waitForSocketOpen(ws, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    if (ws.readyState === WebSocket.OPEN) {
      resolve();
      return;
    }
    let timeoutId;
    const cleanup = () => {
      ws.off("open", onOpen);
      ws.off("error", onError);
      if (timeoutId) clearTimeout(timeoutId);
    };
    const onOpen = () => {
      cleanup();
      resolve();
    };
    const onError = (error) => {
      cleanup();
      reject(error);
    };
    ws.on("open", onOpen);
    ws.on("error", onError);
    timeoutId = setTimeout(() => {
      cleanup();
      reject(new Error("Timed out while opening websocket connection."));
    }, timeoutMs);
  });
}

function waitForPromptCompletionOverWebSocket(ws, promptId, onProgress, timeoutMs) {
  return new Promise((resolve, reject) => {
    let done = false;
    const timeoutId = setTimeout(() => {
      if (done) return;
      done = true;
      cleanup();
      reject(new Error(`Timed out waiting for prompt ${promptId} after ${Math.round(timeoutMs / 1000)}s.`));
    }, timeoutMs);

    const cleanup = () => {
      ws.off("message", onMessage);
      ws.off("error", onError);
      ws.off("close", onClose);
      clearTimeout(timeoutId);
    };

    const finish = () => {
      if (done) return;
      done = true;
      cleanup();
      resolve();
    };

    const fail = (err) => {
      if (done) return;
      done = true;
      cleanup();
      reject(err);
    };

    const onError = (err) => fail(err);
    const onClose = () => fail(new Error("Websocket closed before prompt completion."));

    const onMessage = (raw) => {
      if (done) return;
      const rawText = parseWebSocketMessage(raw);
      if (!rawText) return;

      let payload;
      try {
        payload = JSON.parse(rawText);
      } catch {
        return;
      }

      const { type, data } = payload;
      if (!data || data.prompt_id !== promptId) return;

      if (type === "progress" && typeof onProgress === "function") {
        const value = Number(data.value);
        const max = Number(data.max);
        if (Number.isFinite(value) && Number.isFinite(max) && max > 0) {
          onProgress(value, max, data.node);
        }
      }

      if (type === "execution_error") {
        fail(
          new Error(
            data.exception_message ??
              data.exception ??
              `ComfyUI reported execution_error for prompt ${promptId}.`,
          ),
        );
        return;
      }

      if (
        type === "execution_success" ||
        (type === "executing" && data.node == null)
      ) {
        finish();
      }
    };

    ws.on("message", onMessage);
    ws.on("error", onError);
    ws.on("close", onClose);
  });
}

function parseCliArgs(args) {
  const options = { error: [], lora: [] };

  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    const flagName = token.startsWith("--") ? token.slice(2).split("=")[0] : "";

    if (!token.startsWith("--") || !SUPPORTED_OPTIONS.includes(flagName)) {
      options.error.push(`${token} is not a supported option.`);
      continue;
    }

    const optionToken = token.slice(2);
    const equalSignIndex = optionToken.indexOf("=");
    let key = optionToken;
    let value;

    if (equalSignIndex >= 0) {
      key = optionToken.slice(0, equalSignIndex);
      value = optionToken.slice(equalSignIndex + 1);
    } else {
      const nextToken = args[i + 1];
      if (nextToken != null && !nextToken.startsWith("--")) {
        value = nextToken;
        i++;
      } else {
        value = "true";
      }
    }

    if (key) {
      const camelKey = kebabToCamelCase(key);
      if (REPEATABLE_OPTIONS.has(key)) {
        options[camelKey].push(value);
      } else {
        options[camelKey] = value;
      }
    }
  }

  return options;
}

function resolveWorkflowFilePath(workflowName) {
  const normalized = workflowName.replace(/\.js$/, "");
  const resolved = path.resolve(WORKFLOWS_DIR, `${normalized}.js`);
  if (!resolved.startsWith(`${WORKFLOWS_DIR}${path.sep}`)) return null;
  return resolved;
}

function defaultTimeoutSeconds(category) {
  if (category === "video" || category === "3d" || category === "pbr") {
    return 3600;
  }
  return 600;
}

function inferPrimaryInputBasename(item) {
  const candidate =
    item.image ??
    item.video ??
    item.audio ??
    item.mesh ??
    (Array.isArray(item.images) ? item.images[0] : null);
  if (!candidate) return null;
  return path.basename(candidate, path.extname(candidate));
}

function defaultExtensionForCategory(category, workflowConfig) {
  if (workflowConfig.defaultExtension) return workflowConfig.defaultExtension;
  switch (category) {
    case "video":
      return ".mp4";
    case "audio":
      return ".flac";
    case "3d":
      return ".glb";
    case "llm":
      return ".txt";
    case "pbr":
    case "utilities":
      return ".png";
    default:
      return ".jpg";
  }
}

async function printWorkflowList() {
  const all = await listAvailableWorkflows(WORKFLOWS_DIR);
  const seamless = new Set(await listSeamlessSupportedWorkflows(WORKFLOWS_DIR));
  const grouped = new Map();
  for (const wf of all) {
    const [cat] = wf.split("/");
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat).push(wf);
  }
  for (const [cat, items] of grouped.entries()) {
    console.log(`\n[${cat}] (${items.length})`);
    for (const wf of items) {
      const badge = seamless.has(wf) ? " [seamless]" : "";
      console.log(`  - ${wf}${badge}`);
    }
  }
}

async function main() {
  const options = parseCliArgs(argv.slice(2));

  if (options.list) {
    await printWorkflowList();
    return;
  }

  const selectedWorkflow = options.workflow;
  const inputFileArg = options.input;

  if (!selectedWorkflow || !inputFileArg || options.error.length > 0) {
    if (!selectedWorkflow) console.error("Error: --workflow argument is required.");
    if (!inputFileArg) console.error("Error: --input argument is required.");
    options.error.forEach((err) => console.error(`Error: ${err}`));

    console.error(
      "\nUsage: node index.js --workflow <category/name> --input <input-json-file> [options]\n" +
        "       node index.js --list\n\n" +
        "Options:\n" +
        "  --api <url> --api-key <key> --output <dir> --timeout <seconds>\n" +
        "  --width <n> --height <n> --steps <n> --cfg <n> --seed <n>\n" +
        "  --tiling [both|x|y|none] --lora <name[:strength]> (repeatable)\n" +
        "  --frames <n> --fps <n> --duration <sec> --lyrics <text>\n" +
        "  --language <lang> --voice <desc> --speaker <name> --ref-text <text>\n" +
        "  --system-prompt <text> --max-tokens <n>\n" +
        "  --scale <n> --creativity <n> --multiplier <n> --resolution <n> --expand <n>\n" +
        "  --image-quality <n>",
    );
    process.exitCode = 1;
    return;
  }

  const workflowFilePath = resolveWorkflowFilePath(selectedWorkflow);
  if (!workflowFilePath || !existsSync(workflowFilePath)) {
    const available = await listAvailableWorkflows(WORKFLOWS_DIR);
    console.error(
      `Error: Workflow "${selectedWorkflow}" does not exist in "workflows/".\nAvailable workflows (${available.length}):\n  - ${available.join("\n  - ")}`,
    );
    process.exitCode = 1;
    return;
  }

  let globalTiling;
  try {
    globalTiling = normalizeTilingMode(options.tiling, "none");
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  let globalLoras;
  try {
    globalLoras = normalizeLoraList(options.lora);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const inputFilePath = path.isAbsolute(inputFileArg)
    ? inputFileArg
    : path.join(process.cwd(), inputFileArg);

  const module = await import(pathToFileURL(workflowFilePath).href);
  const getWorkflowDataFn = module.default;
  const workflowConfig = module.workflowConfig ?? {};
  const category = selectedWorkflow.split("/")[0];
  const defaultExt = defaultExtensionForCategory(category, workflowConfig);
  const requiredInputs = workflowConfig.requiredInputs ?? [];
  const outputMap = workflowConfig.outputMap ?? null;

  console.log("Reading input file...");
  const inputRaw = await fs.readFile(inputFilePath, "utf8");
  const input = JSON.parse(inputRaw);

  if (!Array.isArray(input)) {
    console.error("Error: Input JSON file must contain an array of records.");
    process.exitCode = 1;
    return;
  }

  const recordTilings = [];
  const recordLoras = [];
  for (let i = 0; i < input.length; i++) {
    try {
      recordTilings.push(normalizeTilingMode(input[i]?.tiling, globalTiling));
      const perRecordLoras = input[i]?.loras ?? input[i]?.lora;
      recordLoras.push(
        perRecordLoras != null ? normalizeLoraList(perRecordLoras) : globalLoras,
      );
    } catch (error) {
      console.error(`Error in record ${i + 1}: ${error.message}`);
      process.exitCode = 1;
      return;
    }
  }

  const tilingRequested =
    globalTiling !== "none" || recordTilings.some((mode) => mode !== "none");

  if (tilingRequested && !workflowConfig.supportsSeamlessTiling) {
    const supported = await listSeamlessSupportedWorkflows(WORKFLOWS_DIR);
    console.error(
      `Error: Workflow "${selectedWorkflow}" does not support native seamless tiling.\nWorkflows supporting --tiling:\n  - ${supported.join("\n  - ")}`,
    );
    process.exitCode = 1;
    return;
  }

  let outputDir = options.output ?? OUTPUT_DIR;
  if (!path.isAbsolute(outputDir)) {
    outputDir = path.join(process.cwd(), outputDir);
  }
  if (!existsSync(outputDir)) {
    await fs.mkdir(outputDir, { recursive: true });
  }

  const api = options.api ?? process.env.COMFY_URL ?? COMFY_URL;
  const apiKey = options.apiKey ?? process.env.COMFY_API_KEY;

  const globalWidth = parseIntOrDefault(options.width, workflowConfig.defaultWidth ?? DEFAULT_WIDTH);
  const globalHeight = parseIntOrDefault(options.height, workflowConfig.defaultHeight ?? DEFAULT_HEIGHT);
  const globalSteps = parseIntOrDefault(options.steps, workflowConfig.defaultSteps ?? DEFAULT_STEPS);
  const globalCfg = parseFloatOrDefault(options.cfg, workflowConfig.defaultCfg ?? DEFAULT_CFG);
  const globalFrames = parseIntOrDefault(options.frames, workflowConfig.defaultFrames);
  const globalFps = parseFloatOrDefault(options.fps, workflowConfig.defaultFps);
  const globalDuration = parseFloatOrDefault(options.duration, workflowConfig.defaultDuration);
  const globalScale = parseFloatOrDefault(options.scale, workflowConfig.defaultScale);
  const globalCreativity = parseFloatOrDefault(options.creativity, workflowConfig.defaultCreativity);
  const globalMultiplier = parseIntOrDefault(options.multiplier, workflowConfig.defaultMultiplier);
  const globalResolution = parseIntOrDefault(options.resolution, workflowConfig.defaultResolution);
  const globalExpand = parseIntOrDefault(options.expand, workflowConfig.defaultExpand ?? 0);
  const imageQuality = parseIntOrDefault(options.imageQuality, DEFAULT_IMAGE_QUALITY);
  const timeoutMs =
    parseIntOrDefault(options.timeout, workflowConfig.defaultTimeout ?? defaultTimeoutSeconds(category)) * 1000;

  const baseSeed = parseIntOrDefault(
    options.seed,
    Math.floor(Math.random() * 1000000000000000),
  );

  console.log(`Workflow: ${selectedWorkflow} | Records: ${input.length} | Seed: ${baseSeed} | Timeout: ${Math.round(timeoutMs / 1000)}s\n`);

  const wsClientId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const ws = createComfyWebSocket(api, wsClientId, apiKey);

  try {
    await waitForSocketOpen(ws);

    for (let index = 0; index < input.length; index++) {
      const item = input[index];
      const effectiveTiling = recordTilings[index];
      const effectiveLoras = recordLoras[index];

      // Validate required fields declared by workflowConfig
      let missingField = null;
      for (const reqField of requiredInputs) {
        if (item[reqField] == null || item[reqField] === "") {
          missingField = reqField;
          break;
        }
      }
      if (missingField) {
        console.error(
          `[${index + 1}/${input.length}] ERROR: Record is missing required "${missingField}" field.\n`,
        );
        continue;
      }

      // Compute output slug & target path(s)
      let filename = item.filename;
      let slug;
      if (!filename) {
        if (item.name) {
          slug = slugify(item.name);
        } else {
          const base = inferPrimaryInputBasename(item);
          slug = base ? slugify(base) : `item-${index + 1}`;
        }
        filename = `${slug}${defaultExt}`;
      } else {
        slug = path.basename(filename, path.extname(filename));
      }

      const desiredExt = (path.extname(filename) || defaultExt).toLowerCase();
      const singleOutputPath = path.join(outputDir, filename);

      // Resume / skip check
      if (outputMap) {
        const expectedPaths = Object.values(outputMap).map((label) =>
          path.join(outputDir, `${slug}_${label}${desiredExt}`),
        );
        if (expectedPaths.length > 0 && expectedPaths.every((p) => existsSync(p))) {
          console.log(`[${index + 1}/${input.length}] SKIPPED: ${slug}_* bundle already exists.\n`);
          continue;
        }
      } else if (existsSync(singleOutputPath)) {
        console.log(`[${index + 1}/${input.length}] SKIPPED: ${filename} already exists.\n`);
        continue;
      }

      const timerLabel = `  └ Elapsed time for ${slug}`;
      console.time(timerLabel);
      console.log(`[${index + 1}/${input.length}] STARTING: ${filename}`);

      const effectiveSeed = parseIntOrDefault(item.seed, baseSeed);
      const effectiveWidth = parseIntOrDefault(item.width, globalWidth);
      const effectiveHeight = parseIntOrDefault(item.height, globalHeight);
      const effectiveSteps = parseIntOrDefault(item.steps, globalSteps);
      const effectiveCfg = parseFloatOrDefault(item.cfg, globalCfg);
      const effectiveFrames = parseIntOrDefault(item.frames, globalFrames);
      const effectiveFps = parseFloatOrDefault(item.fps, globalFps);
      const effectiveDuration = parseFloatOrDefault(item.duration, globalDuration);
      const effectiveScale = parseFloatOrDefault(item.scale, globalScale);
      const effectiveCreativity = parseFloatOrDefault(item.creativity, globalCreativity);
      const effectiveMultiplier = parseIntOrDefault(item.multiplier, globalMultiplier);
      const effectiveResolution = parseIntOrDefault(item.resolution, globalResolution);
      const effectiveExpand = parseIntOrDefault(item.expand, globalExpand);
      const effectiveLyrics = item.lyrics ?? options.lyrics;
      const effectiveLanguage = item.language ?? options.language;
      const effectiveRefText = item.ref_text ?? item.refText ?? options.refText;
      const effectiveVoice = item.voice ?? options.voice;
      const effectiveSpeaker = item.speaker ?? options.speaker;
      const effectiveSystemPrompt = item.system_prompt ?? item.systemPrompt ?? options.systemPrompt;
      const effectiveMaxTokens = parseIntOrDefault(
        item.max_tokens ?? item.maxTokens,
        parseIntOrDefault(options.maxTokens, workflowConfig.defaultMaxTokens),
      );

      let hasInlineProgress = false;

      try {
        if (ws.readyState !== WebSocket.OPEN) {
          throw new Error("Shared websocket connection is not open.");
        }

        // Upload any local media referenced by the record
        const uploaded = {};
        const localPaths = {};
        for (const field of ["image", "end_image", "mask", "video", "audio", "ref_audio"]) {
          if (item[field]) {
            const resolved = resolveInputPath(item[field], inputFilePath);
            if (!existsSync(resolved)) {
              throw new Error(`Input ${field} not found: ${resolved}`);
            }
            localPaths[field] = resolved;
            uploaded[field] = await uploadMediaFile(api, resolved, apiKey, UPLOAD_SUBFOLDER);
            console.log(`  ├ Uploaded ${field}: ${uploaded[field]}`);
          }
        }

        if (Array.isArray(item.images) && item.images.length > 0) {
          uploaded.images = [];
          for (const imgArg of item.images) {
            const resolved = resolveInputPath(imgArg, inputFilePath);
            if (!existsSync(resolved)) {
              throw new Error(`Input image not found: ${resolved}`);
            }
            const ref = await uploadMediaFile(api, resolved, apiKey, UPLOAD_SUBFOLDER);
            uploaded.images.push(ref);
            console.log(`  ├ Uploaded images[]: ${ref}`);
          }
          if (!uploaded.image) {
            uploaded.image = uploaded.images[0];
          }
        }

        if (item.mesh) {
          const resolved = resolveInputPath(item.mesh, inputFilePath);
          if (!existsSync(resolved)) {
            throw new Error(`Input mesh not found: ${resolved}`);
          }
          const ref = await uploadMediaFile(api, resolved, apiKey, UPLOAD_3D_SUBFOLDER);
          // Load3DAdvanced resolves paths relative to input/3d/
          uploaded.mesh = ref.startsWith("3d/") ? ref.slice(3) : ref;
          console.log(`  ├ Uploaded mesh: ${uploaded.mesh}`);
        }

        const promptData = await getWorkflowDataFn({
          prompt: item.prompt,
          negativePrompt: item.negative_prompt ?? item.negativePrompt,
          lyrics: effectiveLyrics,
          language: effectiveLanguage,
          refText: effectiveRefText,
          voice: effectiveVoice,
          speaker: effectiveSpeaker,
          systemPrompt: effectiveSystemPrompt,
          maxTokens: effectiveMaxTokens,
          slug,
          cfg: effectiveCfg,
          steps: effectiveSteps,
          seed: effectiveSeed,
          width: effectiveWidth,
          height: effectiveHeight,
          frames: effectiveFrames,
          fps: effectiveFps,
          duration: effectiveDuration,
          scale: effectiveScale,
          creativity: effectiveCreativity,
          multiplier: effectiveMultiplier,
          resolution: effectiveResolution,
          expand: effectiveExpand,
          tiling: effectiveTiling,
          image: uploaded.image,
          endImage: uploaded.end_image,
          images: uploaded.images,
          mask: uploaded.mask,
          video: uploaded.video,
          audio: uploaded.audio,
          audioLocalPath: localPaths.audio,
          refAudio: uploaded.ref_audio,
          mesh: uploaded.mesh,
          record: item,
        });

        // Splice seamless tiling first, then optional --lora right after the loader
        // so execution order is: Loader -> LoRA(s) -> SeamlessTiling -> Sampler.
        if (effectiveTiling !== "none") {
          applySeamlessTiling(promptData, effectiveTiling);
        }
        if (effectiveLoras.length > 0) {
          applyLoras(promptData, effectiveLoras);
          console.log(
            `  ├ LoRAs: ${effectiveLoras.map((l) => `${l.name}:${l.strength}`).join(", ")}`,
          );
        }

        const response = await fetch(`${api}/prompt`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...buildAuthHeaders(apiKey),
          },
          body: JSON.stringify({ prompt: promptData, client_id: wsClientId }),
        });

        if (!response.ok) {
          const errorBody = await response.text().catch(() => "");
          throw new Error(
            `Failed to enqueue ${filename}, HTTP ${response.status}${errorBody ? ` - ${errorBody}` : ""}`,
          );
        }

        const { prompt_id } = await response.json();
        console.log(`  ├ Job enqueued. ID: ${prompt_id}`);

        await waitForPromptCompletionOverWebSocket(
          ws,
          prompt_id,
          (value, max, node) => {
            const percent = Math.floor((value / max) * 100);
            const nodeLabel = node ? ` node=${node}` : "";
            hasInlineProgress = true;
            process.stdout.write(`\r  ├ Progress: ${percent}% (${value}/${max})${nodeLabel}`);
          },
          timeoutMs,
        );

        if (hasInlineProgress) {
          process.stdout.write("\n");
        }

        const artifacts = await getOutputsFromHistory(api, prompt_id, apiKey);
        if (artifacts.length === 0) {
          console.warn("  ├ WARNING: Prompt finished but no output artifacts were found in history.");
          console.timeEnd(timerLabel);
          console.log("");
          continue;
        }

        if (outputMap) {
          let savedCount = 0;
          for (const artifact of artifacts) {
            const label = outputMap[String(artifact.nodeId)];
            if (!label) continue;
            const artExt = path.extname(artifact.filename).toLowerCase() || desiredExt;
            const useExt = artifact.kind === "image" ? desiredExt : artExt;
            const destPath = path.join(outputDir, `${slug}_${label}${useExt}`);
            const buf = await downloadArtifactBuffer(api, artifact, apiKey);
            const fmt = await saveArtifactBuffer(buf, destPath, {
              artifactKind: artifact.kind,
              imageQuality,
            });
            console.log(`  ├ Saved ${path.basename(destPath)} (${fmt}).`);
            savedCount++;
          }
          if (savedCount === 0) {
            // Fallback: save all artifacts sequentially
            for (let k = 0; k < artifacts.length; k++) {
              const artifact = artifacts[k];
              const artExt = path.extname(artifact.filename).toLowerCase() || desiredExt;
              const destPath = path.join(outputDir, `${slug}_${k + 1}${artExt}`);
              const buf = await downloadArtifactBuffer(api, artifact, apiKey);
              const fmt = await saveArtifactBuffer(buf, destPath, {
                artifactKind: artifact.kind,
                imageQuality,
              });
              console.log(`  ├ Saved ${path.basename(destPath)} (${fmt}).`);
            }
          }
        } else if (artifacts.length === 1 || !workflowConfig.saveAllOutputs) {
          // Prefer matching modality artifact (e.g., text for llm/ASR, 3d > audio > video > image)
          const preferredKind =
            workflowConfig.outputKind ?? (category === "llm" ? "text" : category);
          const preferred =
            artifacts.find((a) => a.kind === preferredKind) ??
            artifacts.find((a) => a.kind === "video" && category === "video") ??
            artifacts[0];
          const artExt = path.extname(preferred.filename).toLowerCase();
          const finalPath =
            preferred.kind === "image" || preferred.kind === "text"
              ? singleOutputPath
              : path.join(outputDir, `${slug}${artExt || desiredExt}`);
          const buf = await downloadArtifactBuffer(api, preferred, apiKey);
          const fmt = await saveArtifactBuffer(buf, finalPath, {
            artifactKind: preferred.kind,
            imageQuality,
          });
          console.log(`  ├ Saved ${path.basename(finalPath)} (${fmt}).`);
        } else {
          for (let k = 0; k < artifacts.length; k++) {
            const artifact = artifacts[k];
            const artExt = path.extname(artifact.filename).toLowerCase() || desiredExt;
            const useExt = artifact.kind === "image" ? desiredExt : artExt;
            const destPath = path.join(outputDir, `${slug}_${k + 1}${useExt}`);
            const buf = await downloadArtifactBuffer(api, artifact, apiKey);
            const fmt = await saveArtifactBuffer(buf, destPath, {
              artifactKind: artifact.kind,
              imageQuality,
            });
            console.log(`  ├ Saved ${path.basename(destPath)} (${fmt}).`);
          }
        }
      } catch (error) {
        if (hasInlineProgress) {
          process.stdout.write("\n");
        }
        console.error(`  ├ ERROR: ${error?.message ?? error}`);
      }

      console.timeEnd(timerLabel);
      console.log("");
    }
  } finally {
    await closeWebSocket(ws);
  }
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exitCode = 1;
});
