import type { Metadata } from "next";
import "./globals.css";
import { StructuredData } from "@/components/seo/StructuredData";
import { WebAnalytics } from "@/components/analytics/WebAnalytics";
import { HolidayDecor } from "@/components/seasonal/HolidayDecor";
import { adsenseClientId, site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // Golden retriever puppy face (scripts/build-pet-images.mjs). Search engines use the
  // 48px-multiple icons; the ICO also answers browsers that request /favicon.ico directly.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  title: {
    default: "PetzName | AI Pet Name Generator",
    template: "%s | PetzName",
  },
  description: site.description,
  keywords: ["AI pet name generator", "pet names with meaning", "dog name generator", "cat name generator", "unique pet names"],
  category: "pets",
  ...(adsenseClientId ? { other: { "google-adsense-account": adsenseClientId } } : {}),
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: "PetzName | AI Pet Name Generator",
    description: "Generate six personalized pet names with meaning from your pet's personality, your favorite style, and your story together.",
    siteName: site.name,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "PetzName pet name generator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PetzName | AI Pet Name Generator",
    description: "Generate six personalized pet names with meaning from your pet's personality, your favorite style, and your story together.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><StructuredData /><HolidayDecor />{children}<WebAnalytics /></body></html>;
}
