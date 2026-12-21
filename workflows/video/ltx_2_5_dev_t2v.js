import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "ltx_2_5_dev_t2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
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

  if (prompt != null) workflowData["405:376"].inputs["value"] = prompt;
  if (steps != null) workflowData["405:404"].inputs["steps"] = steps;
  if (seed != null) workflowData["405:338"].inputs["noise_seed"] = seed;
  if (seed != null) workflowData["405:339"].inputs["noise_seed"] = seed + 1;
  if (duration != null) workflowData["405:362"].inputs["value"] = duration;
  workflowData["75"].inputs.filename_prefix = slug;

  return workflowData;
}
