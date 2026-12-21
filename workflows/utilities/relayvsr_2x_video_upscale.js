import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "relayvsr_2x_video_upscale.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".mp4",
  "requiredInputs": [
    "video"
  ],
  "defaultSteps": 1,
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

  if (video != null) workflowData["1"].inputs.file = video;
  if (steps != null) workflowData["108:6"].inputs["steps"] = steps;
  if (cfg != null) workflowData["108:6"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["108:6"].inputs["seed"] = seed;
  workflowData["106"].inputs.filename_prefix = slug;

  return workflowData;
}
