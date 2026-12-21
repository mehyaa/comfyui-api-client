import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "ming_image_0_2_design_edit.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 12,
  "defaultWidth": 896,
  "defaultHeight": 1152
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

  if (image != null) workflowData["49"].inputs.image = image;
  if (width != null) workflowData["91"].inputs["width"] = width;
  if (height != null) workflowData["91"].inputs["height"] = height;
  if (steps != null) workflowData["80:21"].inputs["steps"] = steps;
  if (seed != null) workflowData["80:26"].inputs["noise_seed"] = seed;
  workflowData["344"].inputs.filename_prefix = slug;

  return workflowData;
}
