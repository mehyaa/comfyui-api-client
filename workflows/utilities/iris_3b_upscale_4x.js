import { createTemplateLoader } from "../../lib/template.js";

const loadTemplate = createTemplateLoader(import.meta.url, "iris_3b_upscale_4x.json");

export const workflowConfig = Object.freeze({
  "requiredInputs": [
    "image"
  ],
  "defaultExtension": ".png",
  "defaultScale": 4.0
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

  if (image != null) workflowData["1"].inputs.image = image;
  if (scale != null) workflowData["3"].inputs.output_scale = scale;
  workflowData["4"].inputs.filename_prefix = slug;

  return workflowData;
}
