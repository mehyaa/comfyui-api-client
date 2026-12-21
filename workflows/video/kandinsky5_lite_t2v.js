import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "kandinsky5_lite_t2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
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

  if (prompt != null) workflowData["12:7"].inputs["text"] = prompt;
  if (negativePrompt != null) workflowData["12:2"].inputs["text"] = negativePrompt;
  if (width != null) workflowData["12:5"].inputs["width"] = width;
  if (height != null) workflowData["12:5"].inputs["height"] = height;
  if (steps != null) workflowData["12:8"].inputs["steps"] = steps;
  if (cfg != null) workflowData["12:8"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["12:8"].inputs["seed"] = seed;
  if (frames != null) workflowData["12:5"].inputs["length"] = frames;
  if (fps != null) workflowData["12:10"].inputs["fps"] = fps;
  workflowData["11"].inputs.filename_prefix = slug;

  return workflowData;
}
