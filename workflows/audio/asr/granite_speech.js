import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "granite_speech.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "audio"
  ],
  "defaultExtension": ".txt",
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

  if (audio != null) workflowData["2"].inputs.audio = audio;
  if (language != null) workflowData["3"].inputs.language = language;

  return workflowData;
}
