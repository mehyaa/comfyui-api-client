function rewireModelReferences(workflowData, fromNodeId, fromSlot, toNodeId, toSlot, skipNodeIds) {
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

export function parseLoraSpec(spec) {
  if (typeof spec === "object" && spec !== null) {
    const name = String(spec.name ?? spec.lora ?? "").trim();
    if (!name) {
      throw new Error(`Invalid LoRA object: missing "name".`);
    }
    const strength = spec.strength != null ? Number(spec.strength) : 1.0;
    if (!Number.isFinite(strength)) {
      throw new Error(`Invalid LoRA strength for "${name}".`);
    }
    return { name, strength };
  }

  const raw = String(spec ?? "").trim();
  if (!raw) {
    throw new Error("Empty LoRA specification.");
  }

  const colonIdx = raw.lastIndexOf(":");
  if (colonIdx > 0) {
    const maybeStrength = Number(raw.slice(colonIdx + 1));
    if (Number.isFinite(maybeStrength)) {
      return {
        name: raw.slice(0, colonIdx).trim(),
        strength: maybeStrength,
      };
    }
  }

  return { name: raw, strength: 1.0 };
}

export function normalizeLoraList(value) {
  if (!value) {
    return [];
  }
  const items = Array.isArray(value) ? value : [value];
  return items.filter((item) => item != null && item !== "").map(parseLoraSpec);
}

/**
 * Splices one or more LoraLoaderModelOnly nodes immediately after every
 * UNETLoader or CheckpointLoaderSimple model output (slot 0) in an API prompt graph.
 */
export function applyLoras(workflowData, loras) {
  const specs = normalizeLoraList(loras);
  if (specs.length === 0) {
    return workflowData;
  }

  const loaders = Object.entries(workflowData).filter(
    ([, node]) =>
      node?.class_type === "UNETLoader" ||
      node?.class_type === "CheckpointLoaderSimple",
  );

  if (loaders.length === 0) {
    throw new Error(
      "Cannot apply --lora: workflow has no UNETLoader or CheckpointLoaderSimple node.",
    );
  }

  const newNodes = {};
  const skipIds = new Set();

  for (const [loaderId] of loaders) {
    let currentSourceId = loaderId;
    let currentSourceSlot = 0;

    specs.forEach((spec, idx) => {
      const loraNodeId = `cli_lora_${loaderId}_${idx}`;
      skipIds.add(loraNodeId);
      newNodes[loraNodeId] = {
        class_type: "LoraLoaderModelOnly",
        inputs: {
          model: [currentSourceId, currentSourceSlot],
          lora_name: spec.name,
          strength_model: spec.strength,
        },
      };
      currentSourceId = loraNodeId;
      currentSourceSlot = 0;
    });

    rewireModelReferences(workflowData, loaderId, 0, currentSourceId, 0, skipIds);
  }

  Object.assign(workflowData, newNodes);
  return workflowData;
}
