import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "pid_latent_upscale.json");

export const workflowConfig = Object.freeze({
  "defaultExtension": ".png",
  "defaultSteps": 8,
  "defaultCfg": 1,
  "defaultWidth": 1024,
  "defaultHeight": 1024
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

  if (prompt != null) workflowData["232"].inputs["value"] = prompt;
  if (width != null) workflowData["95:13"].inputs["width"] = width;
  if (width != null) workflowData["94:84"].inputs["width"] = width;
  if (height != null) workflowData["95:13"].inputs["height"] = height;
  if (height != null) workflowData["94:84"].inputs["height"] = height;
  if (steps != null) workflowData["95:3"].inputs["steps"] = steps;
  if (steps != null) workflowData["94:77"].inputs["steps"] = steps;
  if (cfg != null) workflowData["95:3"].inputs["cfg"] = cfg;
  if (cfg != null) workflowData["94:75"].inputs["cfg"] = cfg;
  if (seed != null) workflowData["95:3"].inputs["seed"] = seed;
  if (seed != null) workflowData["94:75"].inputs["noise_seed"] = seed + 1;
  workflowData["233"].inputs.filename_prefix = slug;

  return workflowData;
}
