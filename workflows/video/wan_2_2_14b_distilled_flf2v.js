import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "wan_2_2_14b_distilled_flf2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 20,
  "defaultCfg": 4,
  "defaultWidth": 640,
  "defaultHeight": 640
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

  if (prompt != null) workflowData["90"].inputs["text"] = prompt;
  if (negativePrompt != null) workflowData["78"].inputs["text"] = negativePrompt;
  if (image != null) workflowData["80"].inputs.image = image;
  if (endImage != null) workflowData["89"].inputs.image = endImage;
  if (Array.isArray(images)) {
    if (images[0] != null) workflowData["80"].inputs.image = images[0];
    if (images[1] != null) workflowData["89"].inputs.image = images[1];
  }
  if (width != null) workflowData["81"].inputs["width"] = width;
  if (height != null) workflowData["81"].inputs["height"] = height;
  if (steps != null) workflowData["84"].inputs["steps"] = steps;
  if (steps != null) workflowData["87"].inputs["steps"] = steps;
  if (cfg != null) workflowData["84"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["87"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["84"].inputs["noise_seed"] = seed;
  if (seed != null) workflowData["87"].inputs["noise_seed"] = seed + 1;
  if (frames != null) workflowData["81"].inputs["length"] = frames;
  if (fps != null) workflowData["86"].inputs["fps"] = fps;
  workflowData["83"].inputs.filename_prefix = slug;

  return workflowData;
}
