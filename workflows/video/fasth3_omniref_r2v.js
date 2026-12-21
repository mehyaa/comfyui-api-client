import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "fasth3_omniref_r2v.json");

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

  if (prompt != null) workflowData["138"].inputs["value"] = prompt;
  if (image != null) workflowData["137"].inputs.image = image;
  if (steps != null) workflowData["124"].inputs["steps"] = steps;
  if (seed != null) workflowData["129"].inputs["noise_seed"] = seed;
  if (fps != null) workflowData["130"].inputs["fps"] = fps;
  workflowData["92"].inputs.filename_prefix = slug;

  return workflowData;
}
