import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  async redirects() {
    return [
      { source: "/", destination: "/ar", permanent: true },
      { source: "/retal", destination: "/ar", permanent: false },
      { source: "/jeddah/ajdal", destination: "/ar/projects/ajdal", permanent: true },
      { source: "/riyadh/north-industrial", destination: "/ar/projects/north-industrial", permanent: true },
      { source: "/al-qassim/palm-hills", destination: "/ar/projects/palm-hills", permanent: true },
      { source: "/:city/:slug", destination: "/ar/projects", permanent: false },
      { source: "/ar/media/sample-article", destination: "/ar/media", permanent: false },
      { source: "/retal/:city/:slug", destination: "/:city/:slug", permanent: false },
    ];
  },
};
export default config;
