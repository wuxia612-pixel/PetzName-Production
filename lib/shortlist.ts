export type ShortlistItem = { name: string; meaning: string };

export const SHORTLIST_LIMIT = 12;
const NAME_MAX = 60;
const MEANING_MAX = 220;

function clean(item: unknown): ShortlistItem | null {
  if (!item || typeof item !== "object") return null;
  const { name, meaning } = item as Record<string, unknown>;
  if (typeof name !== "string" || !name.trim()) return null;
  return { name: name.trim().slice(0, NAME_MAX), meaning: typeof meaning === "string" ? meaning.trim().slice(0, MEANING_MAX) : "" };
}

export function sanitizeShortlist(value: unknown): ShortlistItem[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const items: ShortlistItem[] = [];
  for (const raw of value) {
    const item = clean(raw);
    if (!item || seen.has(item.name.toLowerCase())) continue;
    seen.add(item.name.toLowerCase());
    items.push(item);
    if (items.length >= SHORTLIST_LIMIT) break;
  }
  return items;
}

function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

/**
 * Shortlists are shared in the URL fragment (#…), which browsers never send to
 * the server, so no list is stored or logged by PetzName.
 */
export function encodeShortlist(items: ShortlistItem[], title?: string) {
  const payload = { t: title?.trim().slice(0, 80) || undefined, n: sanitizeShortlist(items).map(({ name, meaning }) => [name, meaning]) };
  return toBase64Url(JSON.stringify(payload));
}

export function decodeShortlist(fragment: string): { title?: string; items: ShortlistItem[] } {
  try {
    const payload = JSON.parse(fromBase64Url(fragment.replace(/^#/, ""))) as { t?: unknown; n?: unknown };
    const pairs = Array.isArray(payload.n) ? payload.n : [];
    const items = sanitizeShortlist(pairs.map((pair) => Array.isArray(pair) ? { name: pair[0], meaning: pair[1] } : null));
    return { title: typeof payload.t === "string" ? payload.t.slice(0, 80) : undefined, items };
  } catch {
    return { items: [] };
  }
}

export function nameCardUrl({ name, meaning }: ShortlistItem) {
  const params = new URLSearchParams({ name: name.slice(0, NAME_MAX), meaning: meaning.slice(0, MEANING_MAX) });
  return `/api/name-card?${params.toString()}`;
}
