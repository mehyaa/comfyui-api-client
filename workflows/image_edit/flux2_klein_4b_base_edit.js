import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "flux2_klein_4b_base_edit.json");

export const workflowConfig = Object.freeze({
  inputType: "image-edit",
  supportsSeamlessTiling: true,
  defaultSteps: 20,
  defaultCfg: 5.0,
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
  workflowData["6"].inputs.text = prompt;
  if (negativePrompt) {
    workflowData["7"].inputs.text = negativePrompt;
  }
  workflowData["9"].inputs.filename_prefix = slug;
  workflowData["13"].inputs.width = width;
  workflowData["13"].inputs.height = height;
  workflowData["28"].inputs.width = width;
  workflowData["28"].inputs.height = height;
  workflowData["28"].inputs.steps = steps;
  workflowData["25"].inputs.cfg = cfg;
  workflowData["26"].inputs.noise_seed = seed;

  return workflowData;
}
