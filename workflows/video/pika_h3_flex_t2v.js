import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "pika_h3_flex_t2v.json");

export const workflowConfig = Object.freeze({});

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

  if (seed != null) workflowData["140:129"].inputs["noise_seed"] = seed;
  if (fps != null) workflowData["140:130"].inputs["fps"] = fps;
  workflowData["92"].inputs.filename_prefix = slug;

  return workflowData;
}
