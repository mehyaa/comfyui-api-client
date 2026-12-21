import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "scail_2_character_replacement.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image",
    "video"
  ],
  "defaultWidth": 896,
  "defaultHeight": 512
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

  if (prompt != null) workflowData["213:191"].inputs["text"] = prompt;
  if (image != null) workflowData["30"].inputs.image = image;
  if (video != null) workflowData["155"].inputs.file = video;
  if (width != null) workflowData["213:178"].inputs["value"] = width;
  if (width != null) workflowData["262:236"].inputs["value"] = width;
  if (height != null) workflowData["213:179"].inputs["value"] = height;
  if (height != null) workflowData["262:237"].inputs["value"] = height;
  if (seed != null) workflowData["213:19"].inputs["noise_seed"] = seed;
  if (seed != null) workflowData["262:227"].inputs["noise_seed"] = seed + 1;
  workflowData["202"].inputs.filename_prefix = slug;
  workflowData["271"].inputs.filename_prefix = slug;

  return workflowData;
}
