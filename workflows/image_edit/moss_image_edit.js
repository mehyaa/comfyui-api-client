import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "moss_image_edit.json");

export const workflowConfig = Object.freeze({
  inputType: "image-edit",
  supportsSeamlessTiling: true,
  defaultSteps: 28,
  defaultCfg: 4.0,
});

export default async function getWorkflowData({
  prompt,
  negativePrompt,
  image,
  slug,
  cfg,
  steps,
  seed,
  width,
  height,
}) {
  const workflowData = await loadTemplate();

  workflowData["20"].inputs.image = image;
  workflowData["6"].inputs.prompt = prompt;
  if (negativePrompt) {
    workflowData["7"].inputs.prompt = negativePrompt;
  }
  workflowData["9"].inputs.filename_prefix = slug;
  workflowData["13"].inputs.width = width;
  workflowData["13"].inputs.height = height;
  workflowData["28"].inputs.steps = steps;
  workflowData["30"].inputs.cfg = cfg;
  workflowData["30"].inputs.noise_seed = seed;

  return workflowData;
}
