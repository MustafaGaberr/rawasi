import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/projects";
import { ARTICLES } from "@/lib/articles";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rawasi-sa.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: { path: string; priority: number }[] = [
    { path: "/ar", priority: 1 },
    { path: "/ar/about", priority: 0.9 },
    { path: "/ar/services", priority: 0.9 },
    { path: "/ar/projects", priority: 0.9 },
    { path: "/ar/partners", priority: 0.7 },
    { path: "/ar/media", priority: 0.8 },
    { path: "/ar/contact", priority: 0.8 },
    { path: "/", priority: 0.8 },
    { path: "/privacy", priority: 0.3 },
    { path: "/terms", priority: 0.3 },
  ];
  return [
    ...staticRoutes.map((r) => ({
      url: `${SITE_URL}${r.path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: r.priority,
    })),
    ...PROJECTS.flatMap((p) => [
      {
        url: `${SITE_URL}/ar/projects/${p.slug}`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      },
    ]),
    ...ARTICLES.map((a) => ({
      url: `${SITE_URL}/ar/media/${a.slug}`,
      lastModified: new Date(a.date),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
