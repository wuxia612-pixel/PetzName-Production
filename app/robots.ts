import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/**
 * Crawlers that collect pages to train AI models. They bring no visitors, so they
 * are refused the whole site. AI search and answer bots (OAI-SearchBot,
 * ChatGPT-User, PerplexityBot, Claude-User) stay allowed because they can cite
 * the name guides and send traffic. Search engines and the AdSense crawler
 * (Googlebot, Bingbot, Mediapartners-Google) fall under the default rule.
 * Cloudflare AI Crawl Control enforces the same list at the edge; see
 * CLOUDFLARE_DEPLOYMENT.md.
 */
const AI_TRAINING_CRAWLERS = [
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "CCBot",
  "Google-Extended",
  "Applebot-Extended",
  "Bytespider",
  "Meta-ExternalAgent",
  "FacebookBot",
  "Amazonbot",
  "cohere-training-data-crawler",
  "Diffbot",
  "omgili",
  "Timpibot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/design-system/"] },
      { userAgent: AI_TRAINING_CRAWLERS, disallow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
