export const site = {
  name: "PetzName",
  url: "https://petzname.com",
  description: "Generate six personalized pet names with meaning, shaped by your pet's personality, your favorite style, and your story together.",
  contactEmail: "hello@petzname.com",
  contentUpdated: "2026-12-08T00:00:00.000Z",
} as const;

export const absoluteUrl = (path = "/") => new URL(path, site.url).toString();

const configuredAdsenseId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ?? "ca-pub-9252347925290370";
/** AdSense publisher ID, or null when unset or malformed. Must match public/ads.txt. */
export const adsenseClientId = /^ca-pub-\d+$/.test(configuredAdsenseId) ? configuredAdsenseId : null;
