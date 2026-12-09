import type { NextConfig } from "next";
import { retiredSeoSlugs } from "./lib/seo-pages";

const nextConfig: NextConfig = {
  async redirects() {
    return Object.entries(retiredSeoSlugs).map(([from, to]) => ({ source: `/${from}`, destination: `/${to}`, permanent: true }));
  },
};

export default nextConfig;
