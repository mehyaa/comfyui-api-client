import { createTemplateLoader } from "../../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "htdemucs.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "audio"
  ],
  "defaultExtension": ".flac",
  "outputMap": {
    "3": "bass",
    "4": "drums",
    "5": "other",
    "6": "vocals"
  }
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

  if (audio != null) workflowData["1"].inputs.audio = audio;
  workflowData["3"].inputs.filename_prefix = `${slug}_bass`;
  workflowData["4"].inputs.filename_prefix = `${slug}_drums`;
  workflowData["5"].inputs.filename_prefix = `${slug}_other`;
  workflowData["6"].inputs.filename_prefix = `${slug}_vocals`;

  return workflowData;
}
