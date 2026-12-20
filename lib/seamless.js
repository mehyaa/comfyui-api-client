export const TILING_MODES = Object.freeze(["none", "both", "x", "y"]);

export function normalizeTilingMode(value, defaultMode = "none") {
  if (value == null || value === "") {
    return defaultMode;
  }

  if (value === true || value === "true") {
    return "both";
  }

  if (value === false || value === "false") {
    return "none";
  }

  const normalized = String(value).trim().toLowerCase();
  if (!TILING_MODES.includes(normalized)) {
    throw new Error(
      `Invalid tiling mode "${value}". Expected one of: ${TILING_MODES.join(", ")}.`,
    );
  }

  return normalized;
}

function rewireOutputReferences(workflowData, fromNodeId, fromSlot, toNodeId, toSlot, skipNodeIds) {
  for (const [nodeId, node] of Object.entries(workflowData)) {
    if (skipNodeIds.has(nodeId) || !node?.inputs) {
      continue;
    }

    for (const [inputName, inputValue] of Object.entries(node.inputs)) {
      if (
        Array.isArray(inputValue) &&
        inputValue.length === 2 &&
        String(inputValue[0]) === String(fromNodeId) &&
        inputValue[1] === fromSlot
      ) {
        node.inputs[inputName] = [toNodeId, toSlot];
      }
    }
  }
}

export function applySeamlessTiling(workflowData, tilingMode) {
  const mode = normalizeTilingMode(tilingMode, "none");
  if (mode === "none") {
    return workflowData;
  }

  const tileX = mode === "both" || mode === "x";
  const tileY = mode === "both" || mode === "y";

  const entries = Object.entries(workflowData);
  const newNodes = {};
  const skipIds = new Set();
  let patchedModels = 0;
  let patchedVaes = 0;

  for (const [nodeId, node] of entries) {
    const classType = node?.class_type;

    if (classType === "UNETLoader") {
      const seamlessId = `seamless_model_${nodeId}`;
      skipIds.add(seamlessId);
      newNodes[seamlessId] = {
        class_type: "SeamlessTiling",
        inputs: {
          model: [nodeId, 0],
          tile_x: tileX,
          tile_y: tileY,
        },
      };
      rewireOutputReferences(workflowData, nodeId, 0, seamlessId, 0, skipIds);
      patchedModels++;
    } else if (classType === "VAELoader") {
      const seamlessId = `seamless_vae_${nodeId}`;
      skipIds.add(seamlessId);
      newNodes[seamlessId] = {
        class_type: "SeamlessTilingVAE",
        inputs: {
          vae: [nodeId, 0],
          tile_x: tileX,
          tile_y: tileY,
        },
      };
      rewireOutputReferences(workflowData, nodeId, 0, seamlessId, 0, skipIds);
      patchedVaes++;
    } else if (classType === "CheckpointLoaderSimple") {
      const seamlessModelId = `seamless_model_${nodeId}`;
      const seamlessVaeId = `seamless_vae_${nodeId}`;
      skipIds.add(seamlessModelId);
      skipIds.add(seamlessVaeId);
      newNodes[seamlessModelId] = {
        class_type: "SeamlessTiling",
        inputs: {
          model: [nodeId, 0],
          tile_x: tileX,
          tile_y: tileY,
        },
      };
      newNodes[seamlessVaeId] = {
        class_type: "SeamlessTilingVAE",
        inputs: {
          vae: [nodeId, 2],
          tile_x: tileX,
          tile_y: tileY,
        },
      };
      rewireOutputReferences(workflowData, nodeId, 0, seamlessModelId, 0, skipIds);
      rewireOutputReferences(workflowData, nodeId, 2, seamlessVaeId, 0, skipIds);
      patchedModels++;
      patchedVaes++;
    }
  }

  if (patchedModels === 0 || patchedVaes === 0) {
    throw new Error(
      `Seamless tiling requires both a model loader and a VAE loader in the workflow graph (patched models=${patchedModels}, vaes=${patchedVaes}).`,
    );
  }

  Object.assign(workflowData, newNodes);
  return workflowData;
}
