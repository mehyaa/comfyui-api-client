import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "sam3d_body_video_to_mesh.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".glb",
  "requiredInputs": [
    "video"
  ]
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

  if (prompt != null) workflowData["15"].inputs["text"] = prompt;
  if (video != null) workflowData["85"].inputs.file = video;
  if (width != null) workflowData["131"].inputs["width"] = width;
  if (height != null) workflowData["131"].inputs["height"] = height;
  if (fps != null) workflowData["127"].inputs["fps"] = fps;
  workflowData["135"].inputs.filename_prefix = slug;
  workflowData["143"].inputs.filename_prefix = slug;

  return workflowData;
}
