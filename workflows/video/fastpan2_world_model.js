import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "fastpan2_world_model.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt",
    "image"
  ],
  "defaultSteps": 8,
  "defaultCfg": 1,
  "defaultWidth": 1248,
  "defaultHeight": 704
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

  if (prompt != null) workflowData["6"].inputs["value"] = prompt;
  if (image != null) workflowData["5"].inputs.image = image;
  if (width != null) workflowData["16"].inputs["width"] = width;
  if (height != null) workflowData["16"].inputs["height"] = height;
  if (steps != null) workflowData["17"].inputs["steps"] = steps;
  if (cfg != null) workflowData["17"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["17"].inputs["seed"] = seed;
  if (fps != null) workflowData["19"].inputs["fps"] = fps;
  workflowData["20"].inputs.filename_prefix = slug;

  return workflowData;
}
