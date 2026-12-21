import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "flux3_klein_true_relight.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 16,
  "defaultCfg": 1,
  "defaultWidth": 1360,
  "defaultHeight": 752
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

  if (prompt != null) workflowData["49"].inputs["prompt"] = prompt;
  if (image != null) workflowData["11"].inputs.image = image;
  if (width != null) workflowData["33"].inputs["width"] = width;
  if (height != null) workflowData["33"].inputs["height"] = height;
  if (steps != null) workflowData["7"].inputs["steps"] = steps;
  if (cfg != null) workflowData["7"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["7"].inputs["seed"] = seed;
  workflowData["9"].inputs.filename_prefix = slug;

  return workflowData;
}
