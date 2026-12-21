import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "sam3_image_segment.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".png",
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

  if (prompt != null) workflowData["99:78"].inputs["text"] = prompt;
  if (image != null) workflowData["79"].inputs.image = image;

  return workflowData;
}
