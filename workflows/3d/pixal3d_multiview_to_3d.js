import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "pixal3d_multiview_to_3d.json");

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

  if (image != null) workflowData["364"].inputs.image = image;
  if (width != null) workflowData["312"].inputs["width"] = width;
  if (width != null) workflowData["338"].inputs["width"] = width;
  if (width != null) workflowData["341"].inputs["width"] = width;
  if (width != null) workflowData["342"].inputs["width"] = width;
  if (width != null) workflowData["345"].inputs["width"] = width;
  if (width != null) workflowData["349"].inputs["width"] = width;
  if (width != null) workflowData["350"].inputs["width"] = width;
  if (width != null) workflowData["352"].inputs["width"] = width;
  if (height != null) workflowData["312"].inputs["height"] = height;
  if (height != null) workflowData["338"].inputs["height"] = height;
  if (height != null) workflowData["341"].inputs["height"] = height;
  if (height != null) workflowData["342"].inputs["height"] = height;
  if (height != null) workflowData["345"].inputs["height"] = height;
  if (height != null) workflowData["349"].inputs["height"] = height;
  if (height != null) workflowData["350"].inputs["height"] = height;
  if (height != null) workflowData["352"].inputs["height"] = height;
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
  workflowData["340"].inputs.filename_prefix = slug;
  workflowData["343"].inputs.filename_prefix = slug;
  workflowData["344"].inputs.filename_prefix = slug;
  workflowData["346"].inputs.filename_prefix = slug;
  workflowData["372"].inputs.filename_prefix = slug;

  return workflowData;
}
