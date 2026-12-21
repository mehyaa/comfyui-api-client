import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "qwen3_voice_clone.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "prompt"
  ],
  "defaultExtension": ".flac"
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

  if (prompt != null) workflowData["2"].inputs.text = prompt;
  if (seed != null) workflowData["2"].inputs.seed = seed;
  if (language != null) workflowData["1"].inputs.language = language;
  const cloneAudio = refAudio ?? audio;
  if (cloneAudio != null) workflowData["4"].inputs.audio = cloneAudio;
  if (refText != null) workflowData["5"].inputs.reference_text = refText;
  workflowData["3"].inputs.filename_prefix = slug;

  return workflowData;
}
