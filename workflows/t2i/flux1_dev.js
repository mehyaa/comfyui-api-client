import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "flux1_dev.json");

export const workflowConfig = Object.freeze({
  supportsSeamlessTiling: true,
  defaultSteps: 20,
  defaultCfg: 1.0,
});

export default async function getWorkflowData({
  prompt,
  slug,
  cfg,
  steps,
  seed,
  width,
  height,
}) {
  const workflowData = await loadTemplate();

  workflowData["6"].inputs.clip_l = prompt;
  workflowData["6"].inputs.t5xxl = prompt;
  workflowData["9"].inputs.filename_prefix = slug;
  workflowData["13"].inputs.width = width;
  workflowData["13"].inputs.height = height;
  workflowData["30"].inputs.cfg = cfg;
  workflowData["30"].inputs.steps = steps;
  workflowData["30"].inputs.seed = seed;

  return workflowData;
}
