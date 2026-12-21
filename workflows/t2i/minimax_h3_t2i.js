import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "minimax_h3_t2i.json");

export const workflowConfig = Object.freeze({
  "supportsSeamlessTiling": true,
  "requiredInputs": [
    "prompt"
  ],
  "defaultSteps": 30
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

  if (prompt != null) workflowData["58:12"].inputs["text"] = prompt;
  if (steps != null) workflowData["58:9"].inputs["steps"] = steps;
  if (seed != null) workflowData["58:15"].inputs["noise_seed"] = seed;
  workflowData["48"].inputs.filename_prefix = slug;

  return workflowData;
}
