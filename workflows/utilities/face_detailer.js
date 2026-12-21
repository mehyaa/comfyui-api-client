import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "face_detailer.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultExtension": ".png",
  "defaultSteps": 20,
  "defaultCfg": 6.5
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

  if (image != null) workflowData["2"].inputs.image = image;
  if (prompt != null) workflowData["3"].inputs.text = prompt;
  if (negativePrompt != null) workflowData["4"].inputs.text = negativePrompt;
  if (seed != null) workflowData["7"].inputs.seed = seed;
  if (steps != null) workflowData["7"].inputs.steps = steps;
  if (cfg != null) workflowData["7"].inputs.cfg = cfg;
  if (creativity != null) workflowData["7"].inputs.denoise = creativity;
  workflowData["8"].inputs.filename_prefix = slug;

  return workflowData;
}
