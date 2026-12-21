import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "stable_audio_3_medium.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".flac",
  "requiredInputs": [
    "prompt"
  ],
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

  if (prompt != null) workflowData["52:31"].inputs["value"] = prompt;
  if (steps != null) workflowData["52:3"].inputs["steps"] = steps;
  if (cfg != null) workflowData["52:3"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["52:3"].inputs["seed"] = seed;
  workflowData["57"].inputs.filename_prefix = slug;

  return workflowData;
}
