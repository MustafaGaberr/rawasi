// Placeholder blog articles. Replace with the CMS/backend later (see getArticles in lib/data/repository).
export type Article = { slug: string; title: string; excerpt: string; date: string; category: string; image: string };
export const ARTICLES: Article[] = [
  { slug: "article-1", title: "عنوان مقال مؤقت عن اتجاهات سوق الأراضي في جدة", excerpt: "نص مؤقت يلخص المقال ويعطي القارئ فكرة عن محتواه.", date: "2026-11-20", category: "السوق", image: "/images/ph10.jpg" },
  { slug: "article-2", title: "عنوان مقال مؤقت عن كيف تختار قطعة الأرض المناسبة", excerpt: "نص مؤقت يلخص المقال ويعطي القارئ فكرة عن محتواه.", date: "2026-11-12", category: "إرشادات", image: "/images/ph11.jpg" },
  { slug: "article-3", title: "عنوان مقال مؤقت عن التطوير العمراني المستدام", excerpt: "نص مؤقت يلخص المقال ويعطي القارئ فكرة عن محتواه.", date: "2026-11-03", category: "الاستدامة", image: "/images/ph12.jpg" },
  { slug: "article-4", title: "عنوان مقال مؤقت عن الاستثمار العقاري الآمن", excerpt: "نص مؤقت يلخص المقال ويعطي القارئ فكرة عن محتواه.", date: "2026-10-27", category: "استثمار", image: "/images/ph2.jpg" },
  { slug: "article-5", title: "عنوان مقال مؤقت عن المناطق الصناعية واللوجستية", excerpt: "نص مؤقت يلخص المقال ويعطي القارئ فكرة عن محتواه.", date: "2026-10-15", category: "السوق", image: "/images/ph5.jpg" },
  { slug: "article-6", title: "عنوان مقال مؤقت عن تجربة العيش في مجتمع متكامل", excerpt: "نص مؤقت يلخص المقال ويعطي القارئ فكرة عن محتواه.", date: "2026-10-02", category: "نمط الحياة", image: "/images/ph4.jpg" },
];
