export const locale = {
  code: "ar",
  direction: "rtl",
  label: "العربية",
} as const;
export const navigation = [
  { href: "/ar", label: "الرئيسية" },
  { href: "/ar/about", label: "عن رواسي" },
  { href: "/ar/projects", label: "مشاريعنا" },
  { href: "/ar/media", label: "المركز الإعلامي" },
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
  source: "new-rawasi-content";
};
// Source-mentioned names and categories; no prices, availability or completion claims.
export const projects: Project[] = [
  {
    slug: "ajdal",
    title: "مخطط أجدال",
    city: "جدة",
    category: "متعدد الاستخدامات",
    type: "مخططات أراضٍ",
    description:
      "خيارات للأراضي السكنية والتجارية ضمن رؤية لتطوير بيئات عمرانية متكاملة في جدة.",
    image: "/images/hero.webp",
    source: "new-rawasi-content",
  },
  {
    slug: "abyan-north",
    title: "أبيان نورث",
    city: "جدة",
    category: "سكني",
    type: "مجتمعات سكنية",
    description:
      "فلل سكنية مستقلة في شمال جدة، بمساحات تلائم تطلعات الأسرة السعودية المعاصرة.",
    image: "/images/residence.jpg",
    source: "new-rawasi-content",
  },
  {
    slug: "palm-hills",
    title: "بالم هيلز",
    city: "بانتظار الاعتماد",
    category: "سكني",
    type: "مجتمعات سكنية",
    description:
      "تصور للحياة السكنية يجمع العمارة الحديثة والمساحات الخضراء وممرات المشاة.",
    image: "/images/interior.jpg",
    source: "new-rawasi-content",
  },
  {
    slug: "north-industrial",
    title: "صناعية الشمال",
    city: "الرياض",
    category: "صناعي",
    type: "تطوير استثماري",
    description:
      "وجهة للأنشطة التجارية والخدمية في شمال الرياض، ضمن قطاعات رواسي المتنوعة.",
    image: "/images/architecture.jpg",
    source: "new-rawasi-content",
  },
  {
    slug: "rawasi-logistics",
    title: "مستودعات رواسي اللوجستية",
    city: "بانتظار الاعتماد",
    category: "لوجستي",
    type: "تطوير استثماري",
    description:
      "أصول لوجستية تركز على احتياجات الأعمال وكفاءة المساحات التشغيلية.",
    image: "/images/logistics.jpg",
    source: "new-rawasi-content",
  },
];
export type MediaCategory = "مقالات" | "أخبار" | "صور" | "فيديو";
export type MediaRecord = {
  id: string;
  title: string;
  category: MediaCategory;
  image: string;
  summary: string;
  reading: string;
  demo: true;
};
export const media: MediaRecord[] = [
  {
    id: "human-scale",
    title: "الإنسان أولًا.. قراءة في تفاصيل المكان",
    category: "مقالات",
    image: "/images/hero.webp",
    summary:
      "كيف يلتقي التخطيط المدروس مع احتياجات الحياة اليومية لصناعة تجربة سكنية أكثر اتزانًا؟",
    reading: "٤ دقائق قراءة",
    demo: true,
  },
  {
    id: "places",
    title: "من الفكرة إلى المكان: رحلة التطوير",
    category: "أخبار",
    image: "/images/architecture.jpg",
    summary:
      "نموذج تحريري لطريقة عرض تحديثات المشاريع مستقبلًا، دون الإعلان عن حدث فعلي.",
    reading: "نموذج خبر",
    demo: true,
  },
  {
    id: "details",
    title: "مساحات للعيش.. وتفاصيل تستحق التأمل",
    category: "صور",
    image: "/images/interior.jpg",
    summary: "معرض صور معمارية توضيحية لاستكشاف أسلوب المركز الإعلامي المقترح.",
    reading: "معرض توضيحي",
    demo: true,
  },
  {
    id: "perspectives",
    title: "المشهد العمراني من منظور مختلف",
    category: "فيديو",
    image: "/images/residence.jpg",
    summary:
      "معاينة تصميمية لفئة الفيديو. لم يتم توفير فيلم رسمي للمشروع في هذه المرحلة.",
    reading: "معاينة دون فيديو",
    demo: true,
  },
];
export const conceptualImageCaption =
  "صورة معمارية توضيحية، لا تمثل مشروعًا فعليًا";
