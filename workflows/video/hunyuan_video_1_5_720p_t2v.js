import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "hunyuan_video_1_5_720p_t2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
  ],
  "defaultSteps": 20,
  "defaultCfg": 6,
  "defaultWidth": 1280,
  "defaultHeight": 720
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

  if (prompt != null) workflowData["44"].inputs["text"] = prompt;
  if (negativePrompt != null) workflowData["93"].inputs["text"] = negativePrompt;
  if (width != null) workflowData["124"].inputs["width"] = width;
  if (height != null) workflowData["124"].inputs["height"] = height;
  if (steps != null) workflowData["128"].inputs["steps"] = steps;
  if (cfg != null) workflowData["131"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["129"].inputs["noise_seed"] = seed;
  if (frames != null) workflowData["124"].inputs["length"] = frames;
  if (fps != null) workflowData["101"].inputs["fps"] = fps;
  workflowData["102"].inputs.filename_prefix = slug;

  return workflowData;
}
