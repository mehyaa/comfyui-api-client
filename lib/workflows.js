import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export async function listAvailableWorkflows(workflowsDir) {
  const results = [];

  async function walk(currentDir, prefix = "") {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".") || entry.name.startsWith("_")) {
        continue;
      }

      const fullPath = path.join(currentDir, entry.name);
      const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        await walk(fullPath, relPath);
      } else if (entry.isFile() && entry.name.endsWith(".js")) {
        results.push(relPath.slice(0, -3));
      }
    }
  }

  await walk(workflowsDir);
  return results.sort();
}

export async function listSeamlessSupportedWorkflows(workflowsDir) {
  const allWorkflows = await listAvailableWorkflows(workflowsDir);
  const supported = [];

  for (const name of allWorkflows) {
    const filePath = path.join(workflowsDir, `${name}.js`);
    const mod = await import(pathToFileURL(filePath).href);
    if (mod.workflowConfig?.supportsSeamlessTiling) {
      supported.push(name);
    }
  }

  return supported;
}
