import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "void_video_inpainting.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "video"
  ],
  "defaultSteps": 30,
  "defaultCfg": 6,
  "defaultWidth": 672,
  "defaultHeight": 384
});

export default async function getWorkflowData({
  prompt,
  negativePrompt,
  lyrics,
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
  image,
  endImage,
  images,
  video,
  audio,
  mesh,
}) {
  const workflowData = await loadTemplate();

  if (prompt != null) workflowData["167:149:78"].inputs["text"] = prompt;
  if (negativePrompt != null) workflowData["167:7"].inputs["text"] = negativePrompt;
  if (video != null) workflowData["4"].inputs.file = video;
  if (width != null) workflowData["167:147"].inputs["value"] = width;
  if (height != null) workflowData["167:148"].inputs["value"] = height;
  if (steps != null) workflowData["167:138"].inputs["steps"] = steps;
  if (steps != null) workflowData["167:137"].inputs["steps"] = steps;
  if (cfg != null) workflowData["167:136"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["167:140"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["167:141"].inputs["noise_seed"] = seed;
  if (duration != null) workflowData["167:163"].inputs["value"] = duration;
  workflowData["38"].inputs.filename_prefix = slug;
  workflowData["48"].inputs.filename_prefix = slug;

  return workflowData;
}
