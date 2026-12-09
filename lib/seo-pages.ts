import { breedTopics } from "./seo-content/breeds";
import { catTopics } from "./seo-content/cats";
import { dogTopics } from "./seo-content/dogs";
import { seasonalTopics } from "./seo-content/seasonal";
import { styleTopics } from "./seo-content/styles";
import type { SeoCategory, SeoTopic } from "./seo-content/types";
import type { PetType } from "@/components/landing/Generator";

export type { SeoCategory, SeoNameGroup, SeoNameIdea, SeoTip, SeoTopic } from "./seo-content/types";
export type SeoPage = SeoTopic;

/**
 * Single source of truth for SEO name guides. Content lives in
 * `lib/seo-content/*`, one hand-written entry per topic.
 */
export const seoPages: SeoPage[] = [...dogTopics, ...catTopics, ...breedTopics, ...styleTopics, ...seasonalTopics];
export const seoPageBySlug = new Map(seoPages.map((page) => [page.slug, page]));

export function getSeoPage(slug: string) {
  return seoPageBySlug.get(slug);
}

export const seoCategories: { id: SeoCategory; title: string }[] = [
  { id: "dogs", title: "Dog name guides" },
  { id: "cats", title: "Cat name guides" },
  { id: "other", title: "Other pet name guides" },
  { id: "styles", title: "Names by style" },
];

export function seoPagesInCategory(category: SeoCategory) {
  return seoPages.filter((page) => page.category === category);
}

export function nameCount(page: SeoPage) {
  return page.groups.reduce((total, group) => total + group.names.length, 0);
}

/** Retired thin pages, permanently redirected to the guide that now covers them. */
export const retiredSeoSlugs: Record<string, string> = {
  "large-dog-names": "big-dog-names",
  "giant-dog-names": "big-dog-names",
  "strong-dog-names": "big-dog-names",
  "long-dog-names": "dog-names",
};

if (process.env.NODE_ENV !== "production") {
  for (const page of seoPages) {
    for (const slug of page.related) {
      if (!seoPageBySlug.has(slug)) throw new Error(`SEO page "${page.slug}" links to unknown related page "${slug}".`);
    }
  }
}

const styleDefaults: Record<string, string[]> = {
  "funny-pet-names": ["Funny"],
  "cool-pet-names": ["Strong"],
  "luxury-pet-names": ["Elegant", "Royal"],
  "anime-pet-names": ["Japanese-inspired"],
  "mythology-pet-names": ["Fantasy"],
  "warrior-cat-names": ["Fantasy", "Strong"],
  "christmas-pet-names": ["Festive"],
  "winter-pet-names": ["Festive"],
  "cute-dog-names": ["Cute"],
  "cute-cat-names": ["Cute"],
};

/** Starting generator settings for the generator embedded on each guide. */
export function generatorDefaults(page: SeoPage): { pet: PetType; styles: string[] } {
  const pet: PetType = page.category === "cats" ? "cat" : page.category === "other" ? "other" : "dog";
  return { pet, styles: styleDefaults[page.slug] ?? ["Cute"] };
}
