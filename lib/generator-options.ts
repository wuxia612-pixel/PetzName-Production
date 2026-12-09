/** Naming styles shared by the generator UI and /api/generate-names. */
export const NAMING_STYLES = ["Cute", "Royal", "Fantasy", "Japanese-inspired", "Strong", "Funny", "Elegant", "Festive"] as const;
export type NamingStyle = typeof NAMING_STYLES[number];

/** Styles only offered in the UI during their season. The API always accepts them. */
export const SEASONAL_STYLES: Partial<Record<NamingStyle, (date: Date) => boolean>> = {
  Festive: isFestiveSeason,
};

/** Extra guidance sent to the model for styles whose label alone is ambiguous. */
export const STYLE_PROMPT_HINTS: Partial<Record<NamingStyle, string>> = {
  Festive: "Festive (Christmas and winter holiday themes, such as reindeer, carols, seasonal treats, and winter nights)",
};

/** 1 December to 6 January (Epiphany), in the visitor's local time. */
export function isFestiveSeason(date: Date) {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 6);
}

/* ---------- Structured pet profile (shared by the generator panel and the API) ---------- */

/** Coat colours and patterns, with a swatch colour for the panel. */
export const COAT_OPTIONS = [
  { id: "black", label: "Black", swatch: "#1f2328" },
  { id: "white", label: "White", swatch: "#ffffff" },
  { id: "grey", label: "Grey", swatch: "#9aa3ab" },
  { id: "brown", label: "Brown", swatch: "#7a4b2a" },
  { id: "golden", label: "Golden", swatch: "#e0a83a" },
  { id: "ginger", label: "Ginger", swatch: "#d9772b" },
  { id: "cream", label: "Cream", swatch: "#f1e2c2" },
  { id: "spotted", label: "Spotted / patches", swatch: "radial-gradient(circle at 30% 35%,#1f2328 22%,transparent 24%),radial-gradient(circle at 70% 65%,#d9772b 22%,transparent 24%),#fff" },
  { id: "striped", label: "Tabby / striped", swatch: "repeating-linear-gradient(45deg,#7a4b2a 0 4px,#c89a62 4px 8px)" },
] as const;
export type CoatId = typeof COAT_OPTIONS[number]["id"];

export const SIZE_OPTIONS = ["Tiny", "Small", "Medium", "Large", "Giant"] as const;
export type PetSize = typeof SIZE_OPTIONS[number];

/** Personality sliders. Values run from -2 (left) to 2 (right); 0 means no preference. */
export const PERSONALITY_AXES = [
  { id: "energy", left: "Calm", right: "Energetic" },
  { id: "affection", left: "Independent", right: "Cuddly" },
  { id: "vibe", left: "Dignified", right: "Goofy" },
] as const;
export type PersonalityAxis = typeof PERSONALITY_AXES[number]["id"];

export const INTEREST_OPTIONS = ["Music", "Food", "Travel", "Books", "Films", "Sports", "Nature", "Space", "History", "Mythology", "Gaming", "Art"] as const;
export type Interest = typeof INTEREST_OPTIONS[number];

export const LENGTH_OPTIONS = [
  { id: "short", label: "Short (1–2 syllables)" },
  { id: "any", label: "Any length" },
  { id: "long", label: "Longer, with a nickname" },
] as const;
export type NameLength = typeof LENGTH_OPTIONS[number]["id"];

export type PetTraits = {
  species?: string;
  coats: CoatId[];
  size?: PetSize;
  personality: Partial<Record<PersonalityAxis, number>>;
  interests: Interest[];
  startsWith?: string;
  length: NameLength;
};

export const EMPTY_TRAITS: PetTraits = { coats: [], personality: {}, interests: [], length: "any" };

/** Words for slider positions, used in the profile summary and the AI prompt. */
export function personalityWord(axis: PersonalityAxis, value: number) {
  const config = PERSONALITY_AXES.find((item) => item.id === axis);
  if (!config || !value) return null;
  const side = value < 0 ? config.left : config.right;
  return Math.abs(value) >= 2 ? `Very ${side.toLowerCase()}` : side;
}
