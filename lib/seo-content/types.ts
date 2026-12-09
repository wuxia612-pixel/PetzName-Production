export type SeoNameIdea = { name: string; meaning: string };

export type SeoNameGroup = {
  title: string;
  intro: string;
  names: SeoNameIdea[];
};

export type SeoTip = { title: string; body: string };

export type SeoCategory = "dogs" | "cats" | "other" | "styles";

/**
 * One SEO name guide. Every field is written for that topic only: no shared
 * name bank and no templated meanings, so each page has distinct value.
 */
export type SeoTopic = {
  slug: string;
  category: SeoCategory;
  /** Short label used in navigation and link cards, e.g. "Black cat names". */
  label: string;
  /** One-line summary used on link cards. */
  summary: string;
  title: string;
  description: string;
  eyebrow: string;
  intro: string[];
  groups: SeoNameGroup[];
  tips: SeoTip[];
  faq: [string, string][];
  related: string[];
};

/** Compact authoring helper: `group("Title", "Intro", [["Name", "Meaning"], ...])`. */
export function group(title: string, intro: string, names: [string, string][]): SeoNameGroup {
  return { title, intro, names: names.map(([name, meaning]) => ({ name, meaning })) };
}
