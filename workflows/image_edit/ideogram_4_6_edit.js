import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "ideogram_4_6_edit.json");

export const workflowConfig = Object.freeze({
  "supportsSeamlessTiling": true,
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 12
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

  if (prompt != null) workflowData["5"].inputs["value"] = prompt;
  if (image != null) workflowData["55"].inputs.image = image;
  if (steps != null) workflowData["15"].inputs["steps"] = steps;
  if (seed != null) workflowData["7"].inputs["seed"] = seed;
  if (seed != null) workflowData["11"].inputs["noise_seed"] = seed + 1;
  workflowData["18"].inputs.filename_prefix = slug;

  return workflowData;
}
