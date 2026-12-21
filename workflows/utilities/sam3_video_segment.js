import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "sam3_video_segment.json");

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

  if (prompt != null) workflowData["114:100"].inputs["text"] = prompt;
  if (video != null) workflowData["115"].inputs.file = video;

  return workflowData;
}
