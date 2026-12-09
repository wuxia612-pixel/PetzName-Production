import Script from "next/script";
import { adsenseClientId } from "@/lib/site";

/**
 * Loads Google AdSense Auto ads on pages with substantial publisher content:
 * the homepage (generator plus guides and FAQ) and the SEO name guides.
 * Legal and contact pages intentionally do not render it.
 * Set NEXT_PUBLIC_ADSENSE_CLIENT_ID to an empty string to disable ads locally.
 */
export function AdSenseScript() {
  if (!adsenseClientId) return null;

  return (
    <Script
      async
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
      crossOrigin="anonymous"
    />
  );
}
