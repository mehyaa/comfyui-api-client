import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "whisper_large_v3_turbo.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "audio"
  ],
  "defaultExtension": ".srt",
  "outputKind": "text"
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

  if (audioLocalPath != null) workflowData["2"].inputs.filepath = audioLocalPath;
  if (language != null) workflowData["3"].inputs.language = language;
  workflowData["6"].inputs.prefix = slug;

  return workflowData;
}
