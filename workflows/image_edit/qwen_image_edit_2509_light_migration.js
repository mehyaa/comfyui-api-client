import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "qwen_image_edit_2509_light_migration.json");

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

  if (image != null) workflowData["6"].inputs.image = image;
  if (endImage != null) workflowData["7"].inputs.image = endImage;
  if (Array.isArray(images)) {
    if (images[0] != null) workflowData["6"].inputs.image = images[0];
    if (images[1] != null) workflowData["7"].inputs.image = images[1];
  }
  if (seed != null) workflowData["471:121"].inputs["seed"] = seed;
  workflowData["5"].inputs.filename_prefix = slug;

  return workflowData;
}
