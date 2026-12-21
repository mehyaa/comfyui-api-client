import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "pixal3d_trellis2_image_to_3d.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".glb",
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 12,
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

  if (image != null) workflowData["122"].inputs.image = image;
  if (width != null) workflowData["312"].inputs["width"] = width;
  if (height != null) workflowData["312"].inputs["height"] = height;
  if (steps != null) workflowData["12"].inputs["steps"] = steps;
  if (steps != null) workflowData["18"].inputs["steps"] = steps;
  if (steps != null) workflowData["3"].inputs["steps"] = steps;
  if (steps != null) workflowData["23"].inputs["steps"] = steps;
  if (cfg != null) workflowData["12"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["18"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["279"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["3"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["199"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["23"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["12"].inputs["seed"] = seed;
  if (seed != null) workflowData["18"].inputs["seed"] = seed + 1;
  if (seed != null) workflowData["3"].inputs["seed"] = seed + 2;
  if (seed != null) workflowData["23"].inputs["seed"] = seed + 3;
  if (multiplier != null) workflowData["126"].inputs["multiplier"] = multiplier;
  if (multiplier != null) workflowData["125"].inputs["multiplier"] = multiplier;
  workflowData["322"].inputs.filename_prefix = slug;

  return workflowData;
}
