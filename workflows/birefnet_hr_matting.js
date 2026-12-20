import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEMPLATE_FILE = "birefnet_hr_matting.json";

export const workflowConfig = Object.freeze({
  inputType: "image",
  defaultExtension: ".png",
  defaultResolution: 2048,
  defaultExpand: 0,
});

let template;

async function loadTemplate() {
  if (template) {
    return structuredClone(template);
  }

  const content = await fs.readFile(path.join(__dirname, TEMPLATE_FILE), "utf8");

  template = JSON.parse(content);

  return structuredClone(template);
}

export default async function getWorkflowData({
  image,
  slug,
  resolution,
  expand,
}) {
  const workflowData = await loadTemplate();

  workflowData["1"].inputs.image = image;
  if (resolution != null) {
    workflowData["3"].inputs.resolution = resolution;
  }
  if (expand != null) {
    workflowData["4"].inputs.expand = expand;
  }
  workflowData["7"].inputs.filename_prefix = slug;

  return workflowData;
}
