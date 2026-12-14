// Site-facing view of the real content. Everything here comes from lib/projects.ts,
// lib/articles.ts and lib/data/rawasi.ts, which hold the copy transcribed from
// rawasi-sa.com. No placeholder copy lives in this file any more.
import { ARTICLES, type Article } from "./articles";
import { CITIES, PROJECTS } from "./projects";

export const locale = {
  code: "ar",
  direction: "rtl",
  label: "العربية",
} as const;

export const navigation = [
  { href: "/ar", label: "الرئيسية" },
  { href: "/ar/about", label: "عن رواسي" },
  { href: "/ar/services", label: "خدماتنا" },
  { href: "/ar/projects", label: "مشاريعنا" },
  { href: "/ar/partners", label: "شركاؤنا" },
  { href: "/ar/media", label: "المركز الإعلامي" },
  { href: "/ar/contact", label: "اتصل بنا" },
];

export type ProjectCategory = "سكني" | "متعدد الاستخدامات" | "صناعي" | "لوجستي";

export type Project = {
  slug: string;
  title: string;
  city: string;
  category: ProjectCategory;
  type: string;
  description: string;
  image: string;
  imagePosition?: string;
  source: "rawasi-site";
};

const cityName = (slug: string) => CITIES.find((c) => c.slug === slug)?.name ?? "";

export const projects: Project[] = PROJECTS.map((p) => ({
  slug: p.slug,
  title: p.title,
  city: cityName(p.citySlug),
  category: p.category as ProjectCategory,
  type: p.type,
  description: p.desc,
  image: p.image,
  source: "rawasi-site",
}));

export type MediaCategory = "مقالات" | "أخبار" | "صور" | "فيديو";

export type MediaRecord = {
  id: string;
  title: string;
  category: MediaCategory;
  image: string;
  summary: string;
  reading: string;
  href: string;
};

const AR_MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

/** Gregorian date as the live site writes it, without depending on the runtime's calendar data. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${AR_MONTHS[m - 1]} ${y}`;
}

export const media: MediaRecord[] = ARTICLES.map((a: Article) => ({
  id: a.slug,
  title: a.title,
  category: "أخبار" as MediaCategory,
  image: a.image,
  summary: a.excerpt,
  reading: formatDate(a.date),
  href: `/ar/media/${a.slug}`,
}));

export const conceptualImageCaption =
  "صور المشاريع والمقالات من الموقع الرسمي لرواسي العقارية";
