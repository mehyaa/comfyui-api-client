import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "p_h3_image_edit.json");

export const workflowConfig = Object.freeze({
  "supportsSeamlessTiling": true,
  "requiredInputs": [
    "image"
  ]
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

  if (prompt != null) workflowData["24"].inputs["value"] = prompt;
  if (image != null) workflowData["26"].inputs.image = image;
  if (seed != null) workflowData["12"].inputs["noise_seed"] = seed;
  workflowData["16"].inputs.filename_prefix = slug;

  return workflowData;
}
