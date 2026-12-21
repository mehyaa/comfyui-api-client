import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "minimax_h3_image_edit.json");

export const workflowConfig = Object.freeze({
  "supportsSeamlessTiling": true,
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 6,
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

  if (prompt != null) workflowData["39"].inputs["value"] = prompt;
  if (image != null) workflowData["45"].inputs.image = image;
  if (steps != null) workflowData["38"].inputs["steps"] = steps;
  if (cfg != null) workflowData["38"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["38"].inputs["seed"] = seed;
  workflowData["9"].inputs.filename_prefix = slug;

  return workflowData;
}
