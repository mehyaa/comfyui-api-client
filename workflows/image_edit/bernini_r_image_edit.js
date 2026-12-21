import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "bernini_r_image_edit.json");

export const workflowConfig = Object.freeze({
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

  if (prompt != null) workflowData["76:120"].inputs["value"] = prompt;
  if (image != null) workflowData["114"].inputs.image = image;
  if (seed != null) workflowData["76:19"].inputs["noise_seed"] = seed;
  if (seed != null) workflowData["76:15"].inputs["noise_seed"] = seed + 1;
  workflowData["115"].inputs.filename_prefix = slug;

  return workflowData;
}
