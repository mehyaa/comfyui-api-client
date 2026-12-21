import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "wan_animate_2_distilled.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image",
    "video"
  ],
  "defaultSteps": 10,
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

  if (prompt != null) workflowData["604"].inputs["value"] = prompt;
  if (negativePrompt != null) workflowData["261:4"].inputs["text"] = negativePrompt;
  if (image != null) workflowData["189"].inputs.image = image;
  if (video != null) workflowData["240"].inputs.file = video;
  if (steps != null) workflowData["261:18"].inputs["steps"] = steps;
  if (cfg != null) workflowData["261:19"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["261:19"].inputs["noise_seed"] = seed;
  if (frames != null) workflowData["261:247"].inputs["length"] = frames;
  workflowData["292"].inputs.filename_prefix = slug;
  workflowData["246"].inputs.filename_prefix = slug;

  return workflowData;
}
