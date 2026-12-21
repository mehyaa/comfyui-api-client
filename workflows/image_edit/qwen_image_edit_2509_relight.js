import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "qwen_image_edit_2509_relight.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 4,
  "defaultCfg": 1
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

  if (prompt != null) workflowData["15"].inputs["value"] = prompt;
  if (image != null) workflowData["11"].inputs.image = image;
  if (steps != null) workflowData["10:3"].inputs["steps"] = steps;
  if (cfg != null) workflowData["10:3"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["10:3"].inputs["seed"] = seed;
  workflowData["12"].inputs.filename_prefix = slug;

  return workflowData;
}
