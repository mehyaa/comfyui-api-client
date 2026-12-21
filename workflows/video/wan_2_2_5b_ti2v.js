import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "wan_2_2_5b_ti2v.json");

export const workflowConfig = Object.freeze({
  "defaultSteps": 20,
  "defaultCfg": 5,
  "defaultWidth": 1280,
  "defaultHeight": 704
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

  if (prompt != null) workflowData["6"].inputs["text"] = prompt;
  if (negativePrompt != null) workflowData["7"].inputs["text"] = negativePrompt;
  if (width != null) workflowData["55"].inputs["width"] = width;
  if (height != null) workflowData["55"].inputs["height"] = height;
  if (steps != null) workflowData["3"].inputs["steps"] = steps;
  if (cfg != null) workflowData["3"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["3"].inputs["seed"] = seed;
  if (frames != null) workflowData["55"].inputs["length"] = frames;
  if (fps != null) workflowData["57"].inputs["fps"] = fps;
  workflowData["58"].inputs.filename_prefix = slug;

  return workflowData;
}
