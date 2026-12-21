import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "ace_step_1_5_xl_turbo.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".flac",
  "defaultSteps": 8,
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

  if (lyrics != null) workflowData["94"].inputs["lyrics"] = lyrics;
  if (steps != null) workflowData["3"].inputs["steps"] = steps;
  if (cfg != null) workflowData["3"].inputs["cfg"] = cfg;
  if (duration != null) workflowData["98"].inputs["seconds"] = duration;
  if (duration != null) workflowData["94"].inputs["duration"] = duration;
  workflowData["111"].inputs.filename_prefix = slug;

  return workflowData;
}
