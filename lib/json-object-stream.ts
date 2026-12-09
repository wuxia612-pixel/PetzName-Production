/**
 * Incrementally pulls top-level JSON objects out of streamed model text.
 *
 * Models do not reliably keep "one object per line": they may pretty-print
 * objects across lines, wrap them in an array, or add ```json fences. This
 * scanner ignores everything outside braces (tracking strings and escapes so
 * braces inside values are safe) and calls `onObject` for each complete object
 * as soon as its closing brace arrives.
 */
export function createJsonObjectStream(onObject: (value: unknown) => void) {
  let current = "";
  let depth = 0;
  let inString = false;
  let escaped = false;

  return (chunk: string) => {
    for (const char of chunk) {
      if (depth === 0) {
        if (char !== "{") continue;
        current = "{";
        depth = 1;
        continue;
      }
      current += char;
      if (inString) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === "\"") inString = false;
        continue;
      }
      if (char === "\"") inString = true;
      else if (char === "{") depth++;
      else if (char === "}" && --depth === 0) {
        try { onObject(JSON.parse(current)); } catch { /* skip malformed object */ }
        current = "";
      }
    }
  };
}
