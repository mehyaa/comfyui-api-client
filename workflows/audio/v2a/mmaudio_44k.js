import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "mmaudio_44k.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "video"
  ],
  "defaultExtension": ".flac",
  "defaultDuration": 8.0,
  "defaultSteps": 25,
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

  if (video != null) workflowData["1"].inputs.file = video;
  if (prompt != null) workflowData["5"].inputs.prompt = prompt;
  if (negativePrompt != null) workflowData["5"].inputs.negative_prompt = negativePrompt;
  if (duration != null) workflowData["5"].inputs.duration = duration;
  if (steps != null) workflowData["5"].inputs.steps = steps;
  if (cfg != null) workflowData["5"].inputs.cfg = cfg;
  if (seed != null) workflowData["5"].inputs.seed = seed;
  workflowData["6"].inputs.filename_prefix = slug;

  return workflowData;
}
