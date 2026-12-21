import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "idol_image_to_splat.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".glb",
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 20,
  "defaultCfg": 3,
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

  if (image != null) workflowData["99"].inputs.image = image;
  if (width != null) workflowData["75"].inputs["width"] = width;
  if (height != null) workflowData["75"].inputs["height"] = height;
  if (steps != null) workflowData["88:6"].inputs["steps"] = steps;
  if (cfg != null) workflowData["88:6"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["88:6"].inputs["seed"] = seed;
  if (seed != null) workflowData["88:55"].inputs["seed"] = seed + 1;
  if (fps != null) workflowData["41"].inputs["fps"] = fps;
  workflowData["51"].inputs.filename_prefix = slug;
  workflowData["42"].inputs.filename_prefix = slug;
  workflowData["67"].inputs.filename_prefix = slug;

  return workflowData;
}
