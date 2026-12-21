import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "hunyuan3d_2_1_image_to_3d.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".glb",
  "requiredInputs": [
    "image"
  ],
  "defaultSteps": 30,
  "defaultCfg": 5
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

  if (image != null) workflowData["2"].inputs.image = image;
  if (steps != null) workflowData["19:7"].inputs["steps"] = steps;
  if (cfg != null) workflowData["19:7"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["19:7"].inputs["seed"] = seed;
  workflowData["10"].inputs.filename_prefix = slug;

  return workflowData;
}
