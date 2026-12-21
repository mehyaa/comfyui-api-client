import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "ace_music_v1_flash.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".flac",
  "requiredInputs": [
    "prompt"
  ],
  "defaultSteps": 15,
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

  if (prompt != null) workflowData["2"].inputs["value"] = prompt;
  if (lyrics != null) workflowData["3"].inputs["value"] = lyrics;
  if (steps != null) workflowData["10"].inputs["steps"] = steps;
  if (cfg != null) workflowData["10"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["5"].inputs["seed"] = seed;
  workflowData["13"].inputs.filename_prefix = slug;

  return workflowData;
}
