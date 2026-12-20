import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "longcat_image_edit.json");

export const workflowConfig = Object.freeze({
  inputType: "image-edit",
  supportsSeamlessTiling: true,
  defaultSteps: 20,
  defaultCfg: 4.5,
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
  workflowData["11"].inputs.guidance = cfg;
  workflowData["12"].inputs.guidance = cfg;
  workflowData["9"].inputs.filename_prefix = slug;
  workflowData["30"].inputs.cfg = cfg;
  workflowData["30"].inputs.steps = steps;
  workflowData["30"].inputs.seed = seed;

  return workflowData;
}
