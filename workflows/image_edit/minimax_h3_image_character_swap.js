import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "minimax_h3_image_character_swap.json");

export const workflowConfig = Object.freeze({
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

  if (prompt != null) workflowData["43"].inputs["value"] = prompt;
  if (image != null) workflowData["45"].inputs.image = image;
  if (endImage != null) workflowData["64"].inputs.image = endImage;
  if (Array.isArray(images)) {
    if (images[0] != null) workflowData["45"].inputs.image = images[0];
    if (images[1] != null) workflowData["64"].inputs.image = images[1];
  }
  if (steps != null) workflowData["38"].inputs["steps"] = steps;
  if (cfg != null) workflowData["38"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["38"].inputs["seed"] = seed;
  workflowData["9"].inputs.filename_prefix = slug;

  return workflowData;
}
