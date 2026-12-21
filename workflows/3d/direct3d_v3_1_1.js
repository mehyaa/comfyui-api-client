import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "direct3d_v3_1_1.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".glb",
  "requiredInputs": [
    "image",
    "mesh"
  ],
  "defaultSteps": 25,
  "defaultCfg": 5.0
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

  if (image != null) workflowData["1"].inputs.image = image;
  if (mesh != null) workflowData["4"].inputs.model_file = mesh;
  if (steps != null) workflowData["9"].inputs["steps"] = steps;
  if (steps != null) workflowData["12"].inputs["steps"] = steps;
  if (steps != null) workflowData["15"].inputs["steps"] = steps;
  if (cfg != null) workflowData["9"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["12"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["15"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["9"].inputs["seed"] = seed;
  if (seed != null) workflowData["12"].inputs["seed"] = seed + 1;
  if (seed != null) workflowData["15"].inputs["seed"] = seed + 2;
  workflowData["17"].inputs.filename_prefix = slug;

  return workflowData;
}
