import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "minimax_h3_fun_controlnet.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "video"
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

  if (prompt != null) workflowData["138"].inputs["value"] = prompt;
  if (video != null) workflowData["174"].inputs.file = video;
  if (seed != null) workflowData["129"].inputs["noise_seed"] = seed;
  if (fps != null) workflowData["130"].inputs["fps"] = fps;
  workflowData["707"].inputs.filename_prefix = slug;

  return workflowData;
}
