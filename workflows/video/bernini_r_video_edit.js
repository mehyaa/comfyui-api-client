import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "bernini_r_video_edit.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "video"
  ],
  "defaultWidth": 480,
  "defaultHeight": 832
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

  if (prompt != null) workflowData["298:297"].inputs["value"] = prompt;
  if (video != null) workflowData["47"].inputs.file = video;
  if (width != null) workflowData["298:278"].inputs["width"] = width;
  if (height != null) workflowData["298:278"].inputs["height"] = height;
  if (seed != null) workflowData["298:275"].inputs["noise_seed"] = seed;
  if (seed != null) workflowData["298:277"].inputs["noise_seed"] = seed + 1;
  workflowData["46"].inputs.filename_prefix = slug;

  return workflowData;
}
