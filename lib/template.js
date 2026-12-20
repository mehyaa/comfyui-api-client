import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function createTemplateLoader(metaUrl, templateFile) {
  const dir = path.dirname(fileURLToPath(metaUrl));
  let cachedTemplate;

  return async function loadTemplate() {
    if (!cachedTemplate) {
      const content = await fs.readFile(path.join(dir, templateFile), "utf8");
      cachedTemplate = JSON.parse(content);
    }
    return structuredClone(cachedTemplate);
  };
}
