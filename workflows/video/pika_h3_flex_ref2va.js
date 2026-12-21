import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "pika_h3_flex_ref2va.json");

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

  if (prompt != null) workflowData["138"].inputs["value"] = prompt;
  if (image != null) workflowData["149"].inputs.image = image;
  if (endImage != null) workflowData["150"].inputs.image = endImage;
  if (Array.isArray(images)) {
    if (images[0] != null) workflowData["149"].inputs.image = images[0];
    if (images[1] != null) workflowData["150"].inputs.image = images[1];
  }
  if (seed != null) workflowData["129"].inputs["noise_seed"] = seed;
  if (fps != null) workflowData["152"].inputs["fps"] = fps;
  workflowData["92"].inputs.filename_prefix = slug;

  return workflowData;
}
