import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "moss_soundeffect_v2.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
  ],
  "defaultExtension": ".flac",
  "defaultDuration": 8.0,
  "defaultSteps": 50,
  "defaultCfg": 4.0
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

  if (prompt != null) workflowData["2"].inputs.description = prompt;
  if (duration != null) workflowData["2"].inputs.duration_seconds = duration;
  if (seed != null) workflowData["2"].inputs.seed = seed;
  if (steps != null) workflowData["1"].inputs.inference_steps = steps;
  if (cfg != null) workflowData["1"].inputs.cfg_scale = cfg;
  if (negativePrompt != null) workflowData["1"].inputs.negative_prompt = negativePrompt;
  workflowData["3"].inputs.filename_prefix = slug;

  return workflowData;
}
