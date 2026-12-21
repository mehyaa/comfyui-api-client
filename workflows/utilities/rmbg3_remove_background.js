import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "rmbg3_remove_background.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".png",
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 4,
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

  if (prompt != null) workflowData["146:177"].inputs["value"] = prompt;
  if (image != null) workflowData["10"].inputs.image = image;
  if (width != null) workflowData["146:4"].inputs["width"] = width;
  if (height != null) workflowData["146:4"].inputs["height"] = height;
  if (steps != null) workflowData["146:5"].inputs["steps"] = steps;
  if (cfg != null) workflowData["146:5"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["146:5"].inputs["seed"] = seed;
  workflowData["170"].inputs.filename_prefix = slug;
  workflowData["171"].inputs.filename_prefix = slug;

  return workflowData;
}
