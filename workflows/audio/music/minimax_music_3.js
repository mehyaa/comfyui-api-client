import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "minimax_music_3.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".flac",
  "defaultSteps": 30,
  "defaultCfg": 1.7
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

  if (lyrics != null) workflowData["37:13"].inputs["lyrics"] = lyrics;
  if (steps != null) workflowData["37:9"].inputs["steps"] = steps;
  if (cfg != null) workflowData["37:9"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["37:38"].inputs["seed"] = seed;
  workflowData["35"].inputs.filename_prefix = slug;

  return workflowData;
}
