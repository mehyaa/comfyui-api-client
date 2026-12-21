import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "wevisone_vl_image_segment.json");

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

  if (image != null) workflowData["10"].inputs.image = image;

  return workflowData;
}
