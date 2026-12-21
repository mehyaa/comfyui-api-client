import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "minimax_h3_multiframe_ref.json");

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
  if (image != null) workflowData["157"].inputs.image = image;
  if (endImage != null) workflowData["159"].inputs.image = endImage;
  if (Array.isArray(images)) {
    if (images[0] != null) workflowData["157"].inputs.image = images[0];
    if (images[1] != null) workflowData["159"].inputs.image = images[1];
    if (images[2] != null) workflowData["164"].inputs.image = images[2];
    if (images[3] != null) workflowData["167"].inputs.image = images[3];
  }
  if (seed != null) workflowData["129"].inputs["noise_seed"] = seed;
  if (fps != null) workflowData["130"].inputs["fps"] = fps;
  workflowData["92"].inputs.filename_prefix = slug;

  return workflowData;
}
