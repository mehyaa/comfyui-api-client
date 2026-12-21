import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "hunyuanvideo_foley.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "video"
  ],
  "defaultExtension": ".flac",
  "defaultSteps": 30,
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
  if (prompt != null) workflowData["6"].inputs.text_prompt = prompt;
  if (negativePrompt != null) workflowData["6"].inputs.negative_prompt = negativePrompt;
  if (steps != null) workflowData["6"].inputs.num_inference_steps = steps;
  if (cfg != null) workflowData["6"].inputs.guidance_scale = cfg;
  if (seed != null) workflowData["6"].inputs.seed = seed;
  workflowData["7"].inputs.filename_prefix = slug;

  return workflowData;
}
