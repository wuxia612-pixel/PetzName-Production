import Script from "next/script";

const token = process.env.NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN;

/**
 * Cloudflare Web Analytics beacon: cookie-free page-view analytics that
 * excludes known bots, unlike the zone-level request analytics.
 * Renders nothing unless NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN is set at build time.
 */
export function WebAnalytics() {
  if (!token || !/^[a-f0-9]{32}$/i.test(token)) return null;

  return (
    <Script
      defer
      strategy="afterInteractive"
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token })}
    />
  );
}
