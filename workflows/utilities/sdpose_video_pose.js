import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "sdpose_video_pose.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".mp4",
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

  if (video != null) workflowData["694"].inputs.file = video;
  workflowData["697"].inputs.filename_prefix = slug;

  return workflowData;
}
