import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "seedvr2_7b_image_upscale.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".png",
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 1,
  "defaultCfg": 1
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

  if (image != null) workflowData["1"].inputs.image = image;
  if (steps != null) workflowData["66:54"].inputs["steps"] = steps;
  if (cfg != null) workflowData["66:54"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["66:54"].inputs["seed"] = seed;
  workflowData["9"].inputs.filename_prefix = slug;

  return workflowData;
}
