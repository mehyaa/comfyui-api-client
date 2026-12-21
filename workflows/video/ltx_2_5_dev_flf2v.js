import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "ltx_2_5_dev_flf2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 25,
  "defaultWidth": 1280,
  "defaultHeight": 720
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

  if (prompt != null) workflowData["251:252"].inputs["value"] = prompt;
  if (image != null) workflowData["39"].inputs.image = image;
  if (endImage != null) workflowData["31"].inputs.image = endImage;
  if (Array.isArray(images)) {
    if (images[0] != null) workflowData["39"].inputs.image = images[0];
    if (images[1] != null) workflowData["31"].inputs.image = images[1];
  }
  if (width != null) workflowData["251:215"].inputs["value"] = width;
  if (height != null) workflowData["251:216"].inputs["value"] = height;
  if (steps != null) workflowData["251:239"].inputs["steps"] = steps;
  if (seed != null) workflowData["251:196"].inputs["noise_seed"] = seed;
  if (duration != null) workflowData["251:198"].inputs["value"] = duration;
  workflowData["68"].inputs.filename_prefix = slug;

  return workflowData;
}
