import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "qwen_image_layered.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".png",
  "saveAllOutputs": true,
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 20,
  "defaultCfg": 2.5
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

  if (prompt != null) workflowData["116"].inputs["value"] = prompt;
  if (negativePrompt != null) workflowData["83:7"].inputs["text"] = negativePrompt;
  if (image != null) workflowData["74"].inputs.image = image;
  if (steps != null) workflowData["83:3"].inputs["steps"] = steps;
  if (cfg != null) workflowData["83:3"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["83:3"].inputs["seed"] = seed;
  workflowData["60"].inputs.filename_prefix = slug;

  return workflowData;
}
