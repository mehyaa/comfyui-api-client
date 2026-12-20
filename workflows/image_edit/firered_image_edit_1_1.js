import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "firered_image_edit_1_1.json");

export const workflowConfig = Object.freeze({
  inputType: "image-edit",
  supportsSeamlessTiling: true,
  defaultSteps: 8,
  defaultCfg: 1.0,
});

export default async function getWorkflowData({
  prompt,
  negativePrompt,
  image,
  slug,
  cfg,
  steps,
  seed,
}) {
  const workflowData = await loadTemplate();

  workflowData["20"].inputs.image = image;
  workflowData["6"].inputs.prompt = prompt;
  if (negativePrompt) {
    workflowData["7"].inputs.prompt = negativePrompt;
  }
  workflowData["9"].inputs.filename_prefix = slug;
  workflowData["30"].inputs.cfg = cfg;
  workflowData["30"].inputs.steps = steps;
  workflowData["30"].inputs.seed = seed;

  return workflowData;
}
