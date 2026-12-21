import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "comfy_tatami_t2mat.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".png",
  "saveAllOutputs": true,
  "outputMap": {
    "66": "roughness",
    "69": "basecolor",
    "79": "ao",
    "82": "height",
    "91": "normal",
    "121": "texture_image"
  },
  "defaultSteps": 6,
  "defaultCfg": 1,
  "defaultWidth": 2048,
  "defaultHeight": 2048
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

  if (width != null) workflowData["115"].inputs["width"] = width;
  if (height != null) workflowData["115"].inputs["height"] = height;
  if (steps != null) workflowData["117"].inputs["steps"] = steps;
  if (cfg != null) workflowData["117"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["117"].inputs["seed"] = seed;
  workflowData["66"].inputs.filename_prefix = `${slug}_roughness`;
  workflowData["69"].inputs.filename_prefix = `${slug}_basecolor`;
  workflowData["79"].inputs.filename_prefix = `${slug}_ao`;
  workflowData["82"].inputs.filename_prefix = `${slug}_height`;
  workflowData["91"].inputs.filename_prefix = `${slug}_normal`;
  workflowData["121"].inputs.filename_prefix = `${slug}_texture_image`;

  return workflowData;
}
