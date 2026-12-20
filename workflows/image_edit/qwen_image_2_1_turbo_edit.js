import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "qwen_image_2_1_turbo_edit.json");

export const workflowConfig = Object.freeze({
  inputType: "image-edit",
  supportsSeamlessTiling: true,
  defaultSteps: 4,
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
  width,
  height,
}) {
  const workflowData = await loadTemplate();

  const targetRes = Math.max(256, Math.min(4096, Math.round(Math.max(width, height) / 32) * 32));
  workflowData["20"].inputs.image = image;
  workflowData["6"].inputs.prompt = prompt;
  if (negativePrompt) {
    workflowData["6"].inputs.negative_prompt = negativePrompt;
  }
  workflowData["6"].inputs.resolution = targetRes;
  workflowData["9"].inputs.filename_prefix = slug;
  workflowData["30"].inputs.cfg = cfg;
  workflowData["30"].inputs.steps = steps;
  workflowData["30"].inputs.seed = seed;

  return workflowData;
}
