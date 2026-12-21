import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "yue2_text_to_music.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".flac",
  "requiredInputs": [
    "prompt"
  ],
  "defaultSteps": 32,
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

  if (prompt != null) workflowData["33:32"].inputs["value"] = prompt;
  if (lyrics != null) workflowData["33:37"].inputs["value"] = lyrics;
  if (steps != null) workflowData["33:8"].inputs["steps"] = steps;
  if (cfg != null) workflowData["33:8"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["33:34"].inputs["seed"] = seed;
  workflowData["10"].inputs.filename_prefix = slug;

  return workflowData;
}
