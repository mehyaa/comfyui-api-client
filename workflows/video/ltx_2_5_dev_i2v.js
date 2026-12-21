import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "ltx_2_5_dev_i2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 25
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

  if (prompt != null) workflowData["398:376"].inputs["value"] = prompt;
  if (image != null) workflowData["395"].inputs.image = image;
  if (steps != null) workflowData["398:397"].inputs["steps"] = steps;
  if (seed != null) workflowData["398:339"].inputs["noise_seed"] = seed;
  if (seed != null) workflowData["398:338"].inputs["noise_seed"] = seed + 1;
  if (duration != null) workflowData["398:362"].inputs["value"] = duration;
  workflowData["75"].inputs.filename_prefix = slug;

  return workflowData;
}
