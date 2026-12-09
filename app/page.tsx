import { AdSenseScript } from "@/components/ads/AdSenseScript";
import { LandingPage, type GuideGroup } from "@/components/landing/LandingPage";
import { seoCategories, seoPagesInCategory } from "@/lib/seo-pages";

const guideGroups: GuideGroup[] = seoCategories.map((category) => ({
  id: category.id,
  title: category.title,
  links: seoPagesInCategory(category.id).map((page) => ({ href: `/${page.slug}`, label: page.label })),
}));

export default function Home() {
  return <>
    <AdSenseScript />
    <LandingPage guideGroups={guideGroups} />
  </>;
}
