import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "wan_2_2_14b_s2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "audio"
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

  if (audio != null) workflowData["58"].inputs.audio = audio;
  if (fps != null) workflowData["82"].inputs["fps"] = fps;
  workflowData["113"].inputs.filename_prefix = slug;

  return workflowData;
}
