import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "iris_3b_turbo.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
  ],
  "defaultWidth": 1024,
  "defaultHeight": 1024,
  "defaultSteps": 8,
  "defaultCfg": 1.0,
  "supportsSeamlessTiling": false
});

export default async function getWorkflowData({
  prompt,
  negativePrompt,
  lyrics,
  language,
  refText,
  voice,
  speaker,
  systemPrompt,
  maxTokens,
  slug,
  cfg,
  steps,
  seed,
  width,
  height,
  frames,
  fps,
  duration,
  scale,
  creativity,
  multiplier,
  resolution,
  image,
  endImage,
  images,
  video,
  audio,
  audioLocalPath,
  refAudio,
  mesh,
  record,
}) {
  const workflowData = await loadTemplate();

  if (prompt != null) workflowData["3"].inputs.prompt = prompt;
  if (negativePrompt != null) workflowData["4"].inputs.prompt = negativePrompt;
  if (width != null) workflowData["5"].inputs.width = width;
  if (height != null) workflowData["5"].inputs.height = height;
  if (steps != null) workflowData["6"].inputs.steps = steps;
  if (cfg != null) workflowData["8"].inputs.cfg = cfg;
  if (seed != null) workflowData["9"].inputs.seed = seed;
  workflowData["12"].inputs.filename_prefix = slug;

  return workflowData;
}
