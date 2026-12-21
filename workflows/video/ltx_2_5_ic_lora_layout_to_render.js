import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "ltx_2_5_ic_lora_layout_to_render.json");

export const workflowConfig = Object.freeze({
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

  if (prompt != null) workflowData["398:376"].inputs["value"] = prompt;
  if (image != null) workflowData["395"].inputs.image = image;
  if (seed != null) workflowData["398:339"].inputs["noise_seed"] = seed;
  if (seed != null) workflowData["398:338"].inputs["noise_seed"] = seed + 1;
  if (duration != null) workflowData["398:362"].inputs["value"] = duration;
  workflowData["75"].inputs.filename_prefix = slug;

  return workflowData;
}
