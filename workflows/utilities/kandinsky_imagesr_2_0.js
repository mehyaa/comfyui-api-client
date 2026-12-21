import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "kandinsky_imagesr_2_0.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".png",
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

  if (image != null) workflowData["1"].inputs.image = image;
  if (seed != null) workflowData["11"].inputs["noise_seed"] = seed;
  if (scale != null) workflowData["2"].inputs["value"] = scale;
  if (creativity != null) workflowData["13"].inputs["creativity"] = creativity;
  workflowData["17"].inputs.filename_prefix = slug;

  return workflowData;
}
