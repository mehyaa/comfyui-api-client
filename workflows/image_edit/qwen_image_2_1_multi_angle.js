import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "qwen_image_2_1_multi_angle.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultCfg": 1,
  "defaultWidth": 1024,
  "defaultHeight": 1024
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

  if (image != null) workflowData["470"].inputs.image = image;
  if (width != null) workflowData["459:456"].inputs["width"] = width;
  if (height != null) workflowData["459:456"].inputs["height"] = height;
  if (cfg != null) workflowData["459:507"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["459:504"].inputs["noise_seed"] = seed;
  workflowData["461"].inputs.filename_prefix = slug;

  return workflowData;
}
