/**
 * Server-side quality rules for generated names. Pure functions with no
 * dependencies so they can run in the Worker and be unit-checked with Node.
 */

/** Very common pet names. Filtered out of candidates so results feel less generic. */
export const POPULAR_NAMES = new Set([
  "luna", "bella", "max", "charlie", "milo", "lucy", "daisy", "cooper", "oliver", "leo", "bailey", "lily", "lola",
  "rocky", "buddy", "coco", "sadie", "molly", "stella", "bear", "tucker", "duke", "zeus", "nala", "kitty", "simba",
  "chloe", "loki", "teddy", "ollie", "toby", "jack", "penny", "ruby", "rosie", "maggie", "sophie", "zoe", "gracie",
  "riley", "winston", "oscar", "jasper", "tiger", "smokey", "shadow", "oreo", "cleo", "lucky", "ginger", "pepper",
  "sasha", "bentley", "bruno", "louie", "murphy", "gizmo", "willow", "piper", "roxy", "harley", "sammy", "marley",
]);

/**
 * Training cues paired with the endings that rhyme with them. A one-syllable
 * name with the same ending (Kit / sit, Bo / no) slows down training.
 */
const CUE_RHYMES: [cue: string, endings: string[]][] = [
  ["sit", ["it", "itt", "yt"]],
  ["no", ["o", "oe", "ow", "oh"]],
  ["stay", ["ay", "ey", "ae", "ai"]],
  ["down", ["own", "oun"]],
  ["come", ["um", "ome", "umb"]],
  ["heel", ["eel", "eal", "iel"]],
  ["wait", ["ate", "ait", "eight"]],
  ["drop", ["op", "opp"]],
];

const VOWEL_GROUPS = /[aeiouy]+/g;

export function normalizeName(name: string) {
  return name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function syllableCount(word: string) {
  const groups = word.replace(/e$/, "").match(VOWEL_GROUPS);
  return Math.max(1, groups?.length ?? 1);
}

/** Returns the training cue a short name could be confused with, if any. */
export function confusableCue(name: string): string | null {
  const word = normalizeName(name).replace(/[^a-z]/g, "");
  if (!word || word.length > 5 || syllableCount(word) > 1) return null;
  for (const [cue, endings] of CUE_RHYMES) {
    if (word === cue) return cue;
    if (endings.some((ending) => word.endsWith(ending) && word.length <= ending.length + 2)) return cue;
  }
  return null;
}

/** Letters (any script with accents), spaces, hyphens, apostrophes and periods. 1–3 words, ≤ 24 characters. */
export function hasValidShape(name: string) {
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 24) return false;
  if (!/^[\p{L}][\p{L}\p{M}' .-]*$/u.test(trimmed)) return false;
  return trimmed.split(/\s+/).length <= 3;
}

export type CandidateFilterOptions = { avoid: Iterable<string>; allowPopular?: boolean };

/** Removes duplicates, avoided names, malformed names, cue-alikes and (optionally) very popular names. */
export function filterCandidates(names: string[], { avoid, allowPopular = false }: CandidateFilterOptions) {
  const blocked = new Set(Array.from(avoid, normalizeName));
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const raw of names) {
    const name = raw.trim();
    const key = normalizeName(name);
    if (!hasValidShape(name) || seen.has(key) || blocked.has(key)) continue;
    if (!allowPopular && POPULAR_NAMES.has(key)) continue;
    if (confusableCue(name)) continue;
    seen.add(key);
    kept.push(name);
  }
  return kept;
}
