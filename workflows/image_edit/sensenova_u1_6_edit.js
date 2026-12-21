import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "sensenova_u1_6_edit.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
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

  if (prompt != null) workflowData["64"].inputs["value"] = prompt;
  if (negativePrompt != null) workflowData["5"].inputs["text"] = negativePrompt;
  if (image != null) workflowData["79"].inputs.image = image;
  if (seed != null) workflowData["67"].inputs["seed"] = seed;
  workflowData["24"].inputs.filename_prefix = slug;

  return workflowData;
}
