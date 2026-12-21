import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "wan_2_2_14b_distilled_t2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
  ],
  "defaultSteps": 4,
  "defaultCfg": 1,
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

  if (prompt != null) workflowData["89"].inputs["text"] = prompt;
  if (negativePrompt != null) workflowData["72"].inputs["text"] = negativePrompt;
  if (width != null) workflowData["74"].inputs["width"] = width;
  if (height != null) workflowData["74"].inputs["height"] = height;
  if (steps != null) workflowData["81"].inputs["steps"] = steps;
  if (steps != null) workflowData["78"].inputs["steps"] = steps;
  if (cfg != null) workflowData["81"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["78"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["81"].inputs["noise_seed"] = seed;
  if (seed != null) workflowData["78"].inputs["noise_seed"] = seed + 1;
  if (frames != null) workflowData["74"].inputs["length"] = frames;
  if (fps != null) workflowData["88"].inputs["fps"] = fps;
  workflowData["80"].inputs.filename_prefix = slug;

  return workflowData;
}
