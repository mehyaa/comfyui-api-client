import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "sensenova_u1_6.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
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

  if (prompt != null) workflowData["128:81"].inputs["value"] = prompt;
  if (negativePrompt != null) workflowData["5"].inputs["text"] = negativePrompt;
  workflowData["24"].inputs.filename_prefix = slug;

  return workflowData;
}
