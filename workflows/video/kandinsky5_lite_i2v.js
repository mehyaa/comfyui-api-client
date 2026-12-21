import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "kandinsky5_lite_i2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 50,
  "defaultCfg": 5,
  "defaultWidth": 768,
  "defaultHeight": 512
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

  if (prompt != null) workflowData["69:56"].inputs["text"] = prompt;
  if (negativePrompt != null) workflowData["69:57"].inputs["text"] = negativePrompt;
  if (image != null) workflowData["11"].inputs.image = image;
  if (width != null) workflowData["69:59"].inputs["value"] = width;
  if (height != null) workflowData["69:60"].inputs["value"] = height;
  if (steps != null) workflowData["69:63"].inputs["steps"] = steps;
  if (cfg != null) workflowData["69:63"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["69:63"].inputs["seed"] = seed;
  if (frames != null) workflowData["69:62"].inputs["length"] = frames;
  if (fps != null) workflowData["69:66"].inputs["fps"] = fps;
  workflowData["10"].inputs.filename_prefix = slug;

  return workflowData;
}
