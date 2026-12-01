// Placeholder project/city data for the prototype. Replace with the CMS/content source later.
export type City = { slug: string; name: string; lon: number; lat: number; province: string; placeholder?: boolean };
export type Project = {
  slug: string; citySlug: string; title: string; category: string; type: string;
  image: string; desc: string; hasPlots?: boolean; placeholderCity?: boolean;
};

export const CITIES: City[] = [
  { slug: "jeddah", name: "جدة", lon: 39.173, lat: 21.543, province: "makkah" },
  { slug: "riyadh", name: "الرياض", lon: 46.675, lat: 24.713, province: "riyadh" },
  { slug: "dammam", name: "الدمام", lon: 50.1, lat: 26.43, province: "eastern", placeholder: true },
  { slug: "madinah", name: "المدينة المنورة", lon: 39.61, lat: 24.47, province: "al-madinah", placeholder: true },
];

export const PROJECTS: Project[] = [
  { slug: "ajdal", citySlug: "jeddah", title: "مخطط أجدال", category: "متعدد الاستخدامات", type: "مخططات أراضٍ", image: "/images/ph1.jpg", hasPlots: true,
    desc: "خيارات للأراضي السكنية والتجارية ضمن رؤية لتطوير بيئات عمرانية متكاملة في جدة." },
  { slug: "abyan-north", citySlug: "jeddah", title: "أبيان نورث", category: "سكني", type: "فلل ومجتمع سكني", image: "/images/ph7.jpg",
    desc: "نص مؤقت: مجتمع سكني متكامل بتصميم معاصر وخدمات قريبة." },
  { slug: "north-industrial", citySlug: "riyadh", title: "صناعية الشمال", category: "صناعي", type: "أراضٍ ومستودعات", image: "/images/ph5.jpg",
    desc: "نص مؤقت: منطقة صناعية بموقع استراتيجي وربط سريع بالطرق الرئيسية." },
  { slug: "rawasi-logistics", citySlug: "dammam", title: "مستودعات رواسي اللوجستية", category: "لوجستي", type: "مستودعات", image: "/images/ph6.jpg", placeholderCity: true,
    desc: "نص مؤقت: مستودعات لوجستية حديثة. المدينة مؤقتة لحين اعتماد الموقع." },
  { slug: "palm-hills", citySlug: "madinah", title: "بالم هيلز", category: "سكني", type: "شقق ووحدات سكنية", image: "/images/ph3.jpg", placeholderCity: true,
    desc: "نص مؤقت: مشروع سكني. المدينة مؤقتة لحين اعتماد الموقع." },
];

export const cityOf = (slug: string) => CITIES.find((c) => c.slug === slug)!;
export const projectsIn = (citySlug: string) => PROJECTS.filter((p) => p.citySlug === citySlug);
export const projectHref = (p: Project) => `/retal/${p.citySlug}/${p.slug}`;
