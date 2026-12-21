import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "p_h3_image.json");

export const workflowConfig = Object.freeze({
  "supportsSeamlessTiling": true,
  "requiredInputs": [
    "prompt"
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

  if (prompt != null) workflowData["29:24"].inputs["value"] = prompt;
  if (seed != null) workflowData["29:12"].inputs["noise_seed"] = seed;
  workflowData["16"].inputs.filename_prefix = slug;

  return workflowData;
}
