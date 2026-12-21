import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "tangoflux.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
  ],
  "defaultExtension": ".flac",
  "defaultDuration": 10,
  "defaultSteps": 50,
  "defaultCfg": 4.5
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

  if (prompt != null) workflowData["2"].inputs.prompt = prompt;
  if (duration != null) workflowData["2"].inputs.duration = Math.round(duration);
  if (steps != null) workflowData["2"].inputs.steps = steps;
  if (cfg != null) workflowData["2"].inputs.guidance_scale = cfg;
  if (seed != null) workflowData["2"].inputs.seed = seed;
  workflowData["4"].inputs.filename_prefix = slug;

  return workflowData;
}
