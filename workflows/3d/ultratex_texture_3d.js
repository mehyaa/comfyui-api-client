import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "ultratex_texture_3d.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".glb",
  "requiredInputs": [
    "image",
    "mesh"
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

  if (image != null) workflowData["14"].inputs.image = image;
  if (mesh != null) workflowData["234"].inputs.model_file = mesh;
  if (steps != null) workflowData["20"].inputs["steps"] = steps;
  if (steps != null) workflowData["60"].inputs["steps"] = steps;
  if (cfg != null) workflowData["20"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["60"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["20"].inputs["seed"] = seed;
  if (seed != null) workflowData["60"].inputs["seed"] = seed + 1;
  workflowData["81"].inputs.filename_prefix = slug;
  workflowData["228"].inputs.filename_prefix = slug;
  workflowData["230"].inputs.filename_prefix = slug;
  workflowData["231"].inputs.filename_prefix = slug;

  return workflowData;
}
