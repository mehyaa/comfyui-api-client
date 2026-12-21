import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "comfy_tatami_i2mat.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".png",
  "saveAllOutputs": true,
  "outputMap": {
    "66": "roughness",
    "69": "basecolor",
    "79": "ao",
    "82": "height",
    "91": "normal"
  },
  "requiredInputs": [
    "image"
  ]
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

  if (image != null) workflowData["99"].inputs.image = image;
  workflowData["66"].inputs.filename_prefix = `${slug}_roughness`;
  workflowData["69"].inputs.filename_prefix = `${slug}_basecolor`;
  workflowData["79"].inputs.filename_prefix = `${slug}_ao`;
  workflowData["82"].inputs.filename_prefix = `${slug}_height`;
  workflowData["91"].inputs.filename_prefix = `${slug}_normal`;

  return workflowData;
}
