import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "ming_image_0_2_design.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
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

  if (prompt != null) workflowData["80:77"].inputs["value"] = prompt;
  if (steps != null) workflowData["80:21"].inputs["steps"] = steps;
  if (seed != null) workflowData["80:26"].inputs["noise_seed"] = seed;
  workflowData["84"].inputs.filename_prefix = slug;

  return workflowData;
}
