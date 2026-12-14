import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  async redirects() {
    return [
      { source: "/retal", destination: "/", permanent: false },
      { source: "/ar/media/sample-article", destination: "/ar/media", permanent: false },
      { source: "/retal/:city/:slug", destination: "/:city/:slug", permanent: false },
    ];
  },
};
export default config;
