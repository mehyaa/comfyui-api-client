import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "qwen3vl_text_gen.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
  ],
  "defaultExtension": ".txt",
  "outputKind": "text",
  "defaultMaxTokens": 512
});

export default async function getWorkflowData({
  prompt,
  negativePrompt,
  lyrics,
  language,
  refText,
  voice,
  speaker,
  systemPrompt,
  maxTokens,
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
  resolution,
  image,
  endImage,
  images,
  video,
  audio,
  audioLocalPath,
  refAudio,
  mesh,
  record,
}) {
  const workflowData = await loadTemplate();

  if (prompt != null) workflowData["10"].inputs.prompt = prompt;
  if (maxTokens != null) workflowData["10"].inputs.max_length = maxTokens;
  if (systemPrompt != null) workflowData["10"].inputs.system_prompt = systemPrompt;
  if (seed != null) workflowData["10"].inputs["sampling_mode.seed"] = seed % 2147483647;
  if (image != null) {
    workflowData["8"].inputs.image = image;
  } else {
    delete workflowData["10"].inputs["images.image1"];
    delete workflowData["8"];
  }

  return workflowData;
}
