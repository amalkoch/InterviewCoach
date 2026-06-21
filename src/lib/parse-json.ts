/**
 * Robustly extract a JSON object from an LLM response.
 * Some models occasionally wrap output in ```json ... ``` fences despite
 * being told not to. This finds the first balanced JSON object in the string.
 */
export function extractJson<T = unknown>(text: string): T {
  if (!text) {
    throw new Error("Empty model response");
  }

  // Fast path — already pure JSON
  const trimmed = text.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return JSON.parse(trimmed) as T;
  }

  // Strip code fences
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return JSON.parse(fenced[1].trim()) as T;
  }

  // Find the first balanced { ... } block
  const start = trimmed.indexOf("{");
  if (start === -1) {
    throw new Error(`No JSON object found in model response: ${trimmed.slice(0, 120)}`);
  }
  let depth = 0;
  for (let i = start; i < trimmed.length; i++) {
    const c = trimmed[i];
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) {
        return JSON.parse(trimmed.slice(start, i + 1)) as T;
      }
    }
  }
  throw new Error("Unterminated JSON object in model response");
}
