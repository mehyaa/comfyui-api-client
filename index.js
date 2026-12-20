import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { argv } from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";
import WebSocket from "ws";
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

const DEFAULT_STEPS = 30;
const DEFAULT_CFG = 4.0;

const DEFAULT_WIDTH = 1024;
const DEFAULT_HEIGHT = 1024;

const DEFAULT_IMAGE_QUALITY = 95;

const PROMPT_TIMEOUT_MS = 10 * 60 * 1000;

const SUPPORTED_OPTIONS = Object.freeze([
  "api",
  "api-key",
  "cfg",
  "expand",
  "height",
  "image-quality",
  "input",
  "output",
  "resolution",
  "steps",
  "tiling",
  "width",
  "workflow",
]);

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .replaceAll(/\s+/g, "-") // Replace spaces with hyphens
    .replaceAll(/[^\w-]+/g, "") // Remove non-alphanumeric and non-hyphen characters
    .replaceAll(/-{2,}/g, "-") // Replace multiple hyphens with a single hyphen
    .replace(/^-+/, "") // Remove leading hyphens
    .replace(/-+$/, ""); // Remove trailing hyphens
}

function parseIntOrDefault(value, defaultValue) {
  if (value == null || value === "") {
    return defaultValue;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? defaultValue : parsed;
}

function parseFloatOrDefault(value, defaultValue) {
  if (value == null || value === "") {
    return defaultValue;
  }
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

function buildAuthHeaders(apiKey) {
  return apiKey ? { Authorization: `Bearer ${apiKey}` } : {};
}

function resolveInputImagePath(imageArg, inputFilePath) {
  if (path.isAbsolute(imageArg)) {
    return imageArg;
  }

  const relativeToInputDir = path.resolve(path.dirname(inputFilePath), imageArg);
  if (existsSync(relativeToInputDir)) {
    return relativeToInputDir;
  }

  return path.resolve(process.cwd(), imageArg);
}

async function uploadInputImage(api, imagePath, apiKey) {
  const fileBuffer = await fs.readFile(imagePath);
  const fileName = path.basename(imagePath);
  const formData = new FormData();

  formData.append("image", new Blob([fileBuffer]), fileName);
  formData.append("type", "input");
  formData.append("subfolder", UPLOAD_SUBFOLDER);
  formData.append("overwrite", "true");

  const response = await fetch(`${api}/upload/image`, {
    method: "POST",
    headers: buildAuthHeaders(apiKey),
    body: formData,
  });

  if (!response.ok) {
    throw new Error(
      `Failed to upload image "${imagePath}", HTTP ${response.status}`,
    );
  }

  const payload = await response.json();
  return payload.subfolder
    ? `${payload.subfolder}/${payload.name}`
    : payload.name;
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

    const timeoutId = setTimeout(() => {
      resolve();
    }, 1000);

    ws.once("close", () => {
      clearTimeout(timeoutId);
      resolve();
    });

    ws.close(1000, "Job completed");
  });
}

function parseWebSocketMessage(raw) {
  if (typeof raw === "string") {
    return raw;
  }

  if (raw instanceof Buffer) {
    return raw.toString("utf8");
  }

  if (Array.isArray(raw)) {
    return Buffer.concat(raw).toString("utf8");
  }

  return null;
}

function waitForSocketOpen(ws, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    if (ws.readyState === WebSocket.OPEN) {
      resolve();
      return;
    }

    let timeoutId;

    const onOpen = () => {
      cleanup();
      resolve();
    };

    const onError = (error) => {
      cleanup();
      reject(error);
    };

    const cleanup = () => {
      ws.off("open", onOpen);
      ws.off("error", onError);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };

    ws.on("open", onOpen);
    ws.on("error", onError);

    timeoutId = setTimeout(() => {
      cleanup();
      reject(new Error("Timed out while opening websocket connection."));
    }, timeoutMs);
  });
}

function waitForPromptCompletionOverWebSocket(
  ws,
  promptId,
  onProgress,
  timeoutMs = PROMPT_TIMEOUT_MS,
) {
  return new Promise((resolve, reject) => {
    let done = false;

    const timeoutId = setTimeout(() => {
      cleanup();
      reject(new Error(`Timed out waiting for prompt ${promptId} completion.`));
    }, timeoutMs);

    const cleanup = () => {
      ws.off("message", onMessage);
      ws.off("error", onError);
      ws.off("close", onClose);
      clearTimeout(timeoutId);
    };

    const finish = () => {
      if (done) {
        return;
      }

      done = true;
      cleanup();
      resolve();
    };

    const onError = (error) => {
      if (done) {
        return;
      }
      done = true;
      cleanup();
      reject(error);
    };

    const onClose = () => {
      if (done) {
        return;
      }
      done = true;
      cleanup();
      reject(new Error("Websocket closed before prompt completion."));
    };

    const onMessage = (raw) => {
      if (done) {
        return;
      }

      const rawText = parseWebSocketMessage(raw);

      if (!rawText) {
        return;
      }

      let payload;
      try {
        payload = JSON.parse(rawText);
      } catch {
        return;
      }

      const { type, data } = payload;

      if (!data || data.prompt_id !== promptId) {
        return;
      }

      if (type === "progress" && typeof onProgress === "function") {
        const value = Number(data.value);
        const max = Number(data.max);

        if (Number.isFinite(value) && Number.isFinite(max) && max > 0) {
          onProgress(value, max, data.node);
        }
      }

      if (type === "execution_error") {
        onError(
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

async function getGeneratedImageFromHistory(api, promptId, apiKey) {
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
    return null;
  }

  const images = Object.values(outputs).flatMap((output) => output.images ?? []);

  return images.length > 0 ? images[0] : null;
}

function parseCliArgs(args) {
  const options = {
    error: [],
  };

  for (let i = 0; i < args.length; i++) {
    const token = args[i];

    if (
      !token.startsWith("--") ||
      !SUPPORTED_OPTIONS.includes(token.slice(2).split("=")[0])
    ) {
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
      options[kebabToCamelCase(key)] = value;
    }
  }

  return options;
}

function resolveWorkflowFilePath(workflowName) {
  const normalized = workflowName.replace(/\.js$/, "");
  const resolved = path.resolve(WORKFLOWS_DIR, `${normalized}.js`);
  if (!resolved.startsWith(`${WORKFLOWS_DIR}${path.sep}`)) {
    return null;
  }
  return resolved;
}

async function main() {
  const options = parseCliArgs(argv.slice(2));

  const selectedWorkflow = options.workflow;
  const inputFileArg = options.input;

  if (!selectedWorkflow || !inputFileArg || options.error.length > 0) {
    if (!selectedWorkflow) {
      console.error("Error: --workflow argument is required.");
    }

    if (!inputFileArg) {
      console.error("Error: --input argument is required.");
    }

    if (options.error.length > 0) {
      options.error.forEach((err) => console.error(`Error: ${err}`));
    }

    console.error(
      "\nUsage: node index.js --workflow <category/name> --input <input-json-file> [--api <url>] [--api-key <key>] [--width <number>] [--height <number>] [--steps <number>] [--cfg <number>] [--tiling [both|x|y|none]] [--resolution <number>] [--expand <number>] [--image-quality <number>] [--output <output-directory>]",
    );

    process.exitCode = 1;
    return;
  }

  const workflowFilePath = resolveWorkflowFilePath(selectedWorkflow);
  if (!workflowFilePath || !existsSync(workflowFilePath)) {
    const available = await listAvailableWorkflows(WORKFLOWS_DIR);
    console.error(
      `Error: Workflow "${selectedWorkflow}" does not exist in "workflows/".\nAvailable workflows:\n  - ${available.join("\n  - ")}`,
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

  const inputFilePath = path.isAbsolute(inputFileArg)
    ? inputFileArg
    : path.join(process.cwd(), inputFileArg);

  const module = await import(pathToFileURL(workflowFilePath).href);

  const getWorkflowDataFn = module.default;
  const workflowConfig = module.workflowConfig ?? {};
  const inputType = workflowConfig.inputType ?? "text";
  const isImageUtility = inputType === "image";
  const isImageEdit = inputType === "image-edit";
  const requiresImage = isImageUtility || isImageEdit;
  const defaultExtension = workflowConfig.defaultExtension ?? ".jpg";

  // Read JSON input early so we can validate --tiling before touching ComfyUI
  console.log("Reading files...");
  const inputRaw = await fs.readFile(inputFilePath, "utf8");
  const input = JSON.parse(inputRaw);

  if (!Array.isArray(input)) {
    console.error("Error: Input JSON file must contain an array of records.");
    process.exitCode = 1;
    return;
  }

  const recordTilings = [];
  for (let i = 0; i < input.length; i++) {
    try {
      recordTilings.push(normalizeTilingMode(input[i]?.tiling, globalTiling));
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

  // Create output directory if it doesn't exist
  if (!existsSync(outputDir)) {
    await fs.mkdir(outputDir, { recursive: true });
  }

  const api = options.api ?? process.env.COMFY_URL ?? COMFY_URL;
  const apiKey = options.apiKey ?? process.env.COMFY_API_KEY;

  const globalWidth = parseIntOrDefault(options.width, DEFAULT_WIDTH);
  const globalHeight = parseIntOrDefault(options.height, DEFAULT_HEIGHT);
  const globalSteps = parseIntOrDefault(
    options.steps,
    workflowConfig.defaultSteps ?? DEFAULT_STEPS,
  );
  const globalCfg = parseFloatOrDefault(
    options.cfg,
    workflowConfig.defaultCfg ?? DEFAULT_CFG,
  );
  const globalResolution = parseIntOrDefault(
    options.resolution,
    workflowConfig.defaultResolution,
  );
  const globalExpand = parseIntOrDefault(
    options.expand,
    workflowConfig.defaultExpand ?? 0,
  );
  const imageQuality = parseIntOrDefault(
    options.imageQuality,
    DEFAULT_IMAGE_QUALITY,
  );

  const seed = Math.floor(Math.random() * 1000000000000000);

  if (isImageUtility) {
    console.log(`Processing ${input.length} records.\n`);
  } else {
    console.log(`Processing ${input.length} records. Seed: ${seed}\n`);
  }

  const wsClientId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const ws = createComfyWebSocket(api, wsClientId, apiKey);

  try {
    await waitForSocketOpen(ws);

    // Process each item sequentially to avoid overloading the GPU
    for (let index = 0; index < input.length; index++) {
      const item = input[index];
      const effectiveTiling = recordTilings[index];

      let sourceImagePath = null;
      if (requiresImage) {
        if (!item.image) {
          console.error(
            `[${index + 1}/${input.length}] ERROR: Record is missing required "image" field.\n`,
          );
          continue;
        }

        sourceImagePath = resolveInputImagePath(item.image, inputFilePath);
        if (!existsSync(sourceImagePath)) {
          console.error(
            `[${index + 1}/${input.length}] ERROR: Input image not found: ${sourceImagePath}\n`,
          );
          continue;
        }
      }

      if (isImageEdit && !item.prompt) {
        console.error(
          `[${index + 1}/${input.length}] ERROR: Image-edit record is missing required "prompt" field.\n`,
        );
        continue;
      }

      let filename = item.filename;
      let slug;

      if (!filename) {
        if (item.name) {
          slug = slugify(item.name);
        } else if (sourceImagePath) {
          slug = path.basename(sourceImagePath, path.extname(sourceImagePath));
        }

        filename = `${slug}${defaultExtension}`;
      }

      const fileType = (
        path.extname(filename) || defaultExtension
      ).toLowerCase();

      if (!slug) {
        slug = path.basename(filename, path.extname(filename));
      }

      const outputImagePath = path.join(outputDir, filename);

      // If the file already exists, skip it (resume logic in case the process is interrupted)
      if (existsSync(outputImagePath)) {
        console.log(
          `[${index + 1}/${input.length}] SKIPPED: ${filename} already exists.`,
        );
        console.log("");
        continue;
      }

      const timerLabel = `  └ Elapsed time for ${filename}`;

      console.time(timerLabel);

      console.log(`[${index + 1}/${input.length}] STARTING: ${filename}`);

      const effectiveWidth = parseIntOrDefault(item.width, globalWidth);
      const effectiveHeight = parseIntOrDefault(item.height, globalHeight);
      const effectiveSteps = parseIntOrDefault(item.steps, globalSteps);
      const effectiveCfg = parseFloatOrDefault(item.cfg, globalCfg);
      const effectiveResolution = parseIntOrDefault(
        item.resolution,
        globalResolution,
      );
      const effectiveExpand = parseIntOrDefault(item.expand, globalExpand);

      if (isImageUtility) {
        console.log(
          `  ├ Params: resolution=${effectiveResolution}, expand=${effectiveExpand}`,
        );
      } else {
        const tilingSuffix =
          effectiveTiling !== "none" ? `, tiling=${effectiveTiling}` : "";
        console.log(
          `  ├ Params: cfg=${effectiveCfg}, steps=${effectiveSteps}${tilingSuffix}`,
        );
      }

      let generatedImage = null;
      let hasInlineProgress = false;

      try {
        if (ws.readyState !== WebSocket.OPEN) {
          throw new Error("Shared websocket connection is not open.");
        }

        let uploadedImageRef;
        if (requiresImage) {
          uploadedImageRef = await uploadInputImage(
            api,
            sourceImagePath,
            apiKey,
          );
          console.log(`  ├ Uploaded input: ${uploadedImageRef}`);
        }

        const promptData = await getWorkflowDataFn({
          prompt: item.prompt,
          negativePrompt: item.negative_prompt,
          slug,
          cfg: effectiveCfg,
          steps: effectiveSteps,
          seed,
          width: effectiveWidth,
          height: effectiveHeight,
          image: uploadedImageRef,
          resolution: effectiveResolution,
          expand: effectiveExpand,
          tiling: effectiveTiling,
        });

        if (effectiveTiling !== "none") {
          applySeamlessTiling(promptData, effectiveTiling);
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
          console.error(
            `  ├ ERROR: Failed to enqueue ${filename}, HTTP ${response.status}${errorBody ? ` - ${errorBody}` : ""}`,
          );
          console.timeEnd(timerLabel);
          console.log("");
          continue;
        }

        const { prompt_id } = await response.json();

        console.log(`  ├ Job enqueued. ID: ${prompt_id}`);

        if (!isImageUtility) {
          hasInlineProgress = true;
          process.stdout.write(`\r  ├ Progress: 0% (0/${effectiveSteps})`);
        }

        // 2. STEP: Wait for the job to complete (WebSocket)
        await waitForPromptCompletionOverWebSocket(
          ws,
          prompt_id,
          (value, max, node) => {
            const percent = Math.floor((value / max) * 100);

            const nodeLabel = node ? ` node=${node}` : "";

            hasInlineProgress = true;

            process.stdout.write(
              `\r  ├ Progress: ${percent}% (${value}/${max})${nodeLabel}`,
            );
          },
        );

        if (hasInlineProgress) {
          process.stdout.write("\n");
        }

        generatedImage = await getGeneratedImageFromHistory(
          api,
          prompt_id,
          apiKey,
        );
      } catch (error) {
        if (hasInlineProgress) {
          process.stdout.write("\n");
        }
        console.error(`  ├ ERROR: ${error?.message ?? error}`);
        console.timeEnd(timerLabel);
        console.log("");
        continue;
      }

      if (!generatedImage?.filename) {
        console.warn(
          `  ├ WARNING: Image was generated but filename could not be retrieved.`,
        );
        console.timeEnd(timerLabel);
        console.log("");
        continue;
      }

      // 3. STEP: Download the generated image (PNG)
      const viewParams = new URLSearchParams({
        filename: generatedImage.filename,
        type: generatedImage.type ?? "output",
      });
      if (generatedImage.subfolder) {
        viewParams.set("subfolder", generatedImage.subfolder);
      }

      const imageResponse = await fetch(`${api}/view?${viewParams.toString()}`, {
        headers: buildAuthHeaders(apiKey),
      });

      const arrayBuffer = await imageResponse.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // 4. STEP: Convert (if necessary) the image to desired format using Sharp and save it
      switch (fileType) {
        case ".gif":
          await sharp(buffer).gif().toFile(outputImagePath);

          console.log(`  ├ ${filename} saved as GIF.`);

          break;

        case ".png":
          await fs.writeFile(outputImagePath, buffer);

          console.log(`  ├ ${filename} saved as PNG.`);

          break;

        case ".webp":
          await sharp(buffer)
            .webp({ quality: imageQuality })
            .toFile(outputImagePath);

          console.log(
            `  ├ ${filename} saved as WebP with ${imageQuality}% quality.`,
          );
          break;

        case ".jpg":
        case ".jpeg":
        default:
          await sharp(buffer)
            .jpeg({ quality: imageQuality })
            .toFile(outputImagePath);

          console.log(
            `  ├ ${filename} saved as JPG with ${imageQuality}% quality.`,
          );
      }

      console.timeEnd(timerLabel);
      console.log("");
    }
  } finally {
    await closeWebSocket(ws);
  }

  console.log("All tasks completed.");
}

main().catch(console.error);
