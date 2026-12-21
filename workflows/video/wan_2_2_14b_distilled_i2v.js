import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "wan_2_2_14b_distilled_i2v.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultWidth": 640,
  "defaultHeight": 640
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

  if (prompt != null) workflowData["129:93"].inputs["text"] = prompt;
  if (negativePrompt != null) workflowData["129:89"].inputs["text"] = negativePrompt;
  if (image != null) workflowData["97"].inputs.image = image;
  if (width != null) workflowData["129:98"].inputs["width"] = width;
  if (height != null) workflowData["129:98"].inputs["height"] = height;
  if (seed != null) workflowData["129:86"].inputs["noise_seed"] = seed;
  if (seed != null) workflowData["129:85"].inputs["noise_seed"] = seed + 1;
  if (frames != null) workflowData["129:98"].inputs["length"] = frames;
  if (fps != null) workflowData["129:94"].inputs["fps"] = fps;
  workflowData["108"].inputs.filename_prefix = slug;

  return workflowData;
}
