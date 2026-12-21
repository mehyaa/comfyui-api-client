import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "fasth3_i2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 8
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

  if (image != null) workflowData["136"].inputs.image = image;
  if (steps != null) workflowData["105:9"].inputs["steps"] = steps;
  if (seed != null) workflowData["105:15"].inputs["noise_seed"] = seed;
  if (fps != null) workflowData["105:91"].inputs["fps"] = fps;
  workflowData["92"].inputs.filename_prefix = slug;

  return workflowData;
}
