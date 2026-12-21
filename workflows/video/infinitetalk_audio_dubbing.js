import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "infinitetalk_audio_dubbing.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image",
    "audio"
  ],
  "defaultSteps": 6,
  "defaultCfg": 1,
  "defaultWidth": 832,
  "defaultHeight": 480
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

  if (prompt != null) workflowData["188:14"].inputs["text"] = prompt;
  if (negativePrompt != null) workflowData["324:312"].inputs["text"] = negativePrompt;
  if (image != null) workflowData["32"].inputs.image = image;
  if (audio != null) workflowData["90"].inputs.audio = audio;
  if (audio != null) workflowData["24"].inputs.audio = audio;
  if (width != null) workflowData["149"].inputs["value"] = width;
  if (width != null) workflowData["174"].inputs["width"] = width;
  if (width != null) workflowData["175"].inputs["width"] = width;
  if (height != null) workflowData["150"].inputs["value"] = height;
  if (height != null) workflowData["174"].inputs["height"] = height;
  if (height != null) workflowData["175"].inputs["height"] = height;
  if (steps != null) workflowData["188:192"].inputs["steps"] = steps;
  if (steps != null) workflowData["324:320"].inputs["steps"] = steps;
  if (cfg != null) workflowData["188:191"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["324:319"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["188:193"].inputs["noise_seed"] = seed;
  if (seed != null) workflowData["324:321"].inputs["noise_seed"] = seed + 1;
  if (frames != null) workflowData["188:129"].inputs["length"] = frames;
  if (frames != null) workflowData["324:311"].inputs["length"] = frames;
  if (fps != null) workflowData["140"].inputs["fps"] = fps;
  if (fps != null) workflowData["138"].inputs["fps"] = fps;
  workflowData["162"].inputs.filename_prefix = slug;
  workflowData["141"].inputs.filename_prefix = slug;

  return workflowData;
}
