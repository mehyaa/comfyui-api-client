import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "flux3_klein_distilled_edit.json");

export const workflowConfig = Object.freeze({
  inputType: "image-edit",
  supportsSeamlessTiling: true,
  defaultSteps: 16,
  defaultCfg: 1.0,
});

export default async function getWorkflowData({
  prompt,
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
  workflowData["9"].inputs.filename_prefix = slug;
  workflowData["13"].inputs.width = width;
  workflowData["13"].inputs.height = height;
  workflowData["30"].inputs.cfg = cfg;
  workflowData["30"].inputs.steps = steps;
  workflowData["30"].inputs.seed = seed;

  return workflowData;
}
