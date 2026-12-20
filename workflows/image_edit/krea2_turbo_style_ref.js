import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "krea2_turbo_style_ref.json");

export const workflowConfig = Object.freeze({
  inputType: "image-edit",
  supportsSeamlessTiling: true,
  defaultSteps: 8,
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
  workflowData["6"].inputs.prompt = prompt;
  workflowData["9"].inputs.filename_prefix = slug;
  workflowData["11"].inputs.width = width;
  workflowData["11"].inputs.height = height;
  workflowData["13"].inputs.width = width;
  workflowData["13"].inputs.height = height;
  workflowData["28"].inputs.steps = steps;
  workflowData["25"].inputs.cfg = cfg;
  workflowData["26"].inputs.noise_seed = seed;

  return workflowData;
}
