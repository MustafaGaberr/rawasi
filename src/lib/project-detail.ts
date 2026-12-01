// Mock project detail content (typed). Replace with the NestJS/SQL endpoint later.
import type { Project } from "./projects";
export type HomeModel = { name: string; land: number; build: number; floors: string; beds: number; image: string; tour?: boolean };
export type ProjectDetail = {
  tagline: string; neighborhoodTitle: string;
  stats: { label: string; value: number }[];
  models: HomeModel[]; gallery: string[];
};
const IMGS = ["/images/ph1.jpg", "/images/ph7.jpg", "/images/ph3.jpg", "/images/ph2.jpg", "/images/ph4.jpg", "/images/ph8.jpg", "/images/ph12.jpg"];
export function getProjectDetail(p: Project): ProjectDetail {
  const seed = p.slug.length * 7;
  return {
    tagline: `في ${p.title}، مجتمع متكامل صُمم لتعيش فيه عمراً سعيداً مع عائلتك، وتكون بداية حياة جديدة.`,
    neighborhoodTitle: "حيّنا",
    stats: [
      { label: "مساحة البناء (م٢)", value: 120000 + seed * 900 }, { label: "مساحة الأرض (م٢)", value: 310000 + seed * 1500 },
      { label: "عدد النماذج", value: 5 }, { label: "عدد الوحدات", value: 200 + seed * 4 },
      { label: "عدد الشقق", value: 60 + seed }, { label: "عدد الفلل", value: 140 + seed * 3 },
    ],
    models: ["A", "B", "C", "D"].map((n, i) => ({
      name: `نموذج ${n}`, land: 250 + ((seed + i * 53) % 220), build: 300 + ((seed + i * 71) % 230),
      floors: "دور أرضي + دور ونصف علويين", beds: 3 + (i % 2), image: IMGS[(seed + i) % IMGS.length], tour: i < 2,
    })),
    gallery: [p.image, ...IMGS.filter((x) => x !== p.image).slice(0, 5)],
  };
}
