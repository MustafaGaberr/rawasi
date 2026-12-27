// Real articles from the live Rawasi site (rawasi-sa.com/ar/articles), newest first.
// Bodies are the published copy; images are the site's own.
export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  image: string;
  body: string[];
  sourceUrl: string;
};
export const ARTICLES: Article[] = [
  {
    slug: "article-8",
    title: "مزاد أجدال جدة",
    excerpt:
      "بمبيعات تفوق الـ 200 مليون ريال #ملهمة_العقارية @Molhimah_RE تسدل الستار على مزاد #أجدال_جدة بعد تحقيق نجاح مبهر",
    date: "2024-12-01",
    category: "أخبار",
    image: "/images/rawasi/articles/a8.jpg",
    sourceUrl: "https://rawasi-sa.com/ar/article/8",
    body: [
      "بمبيعات تفوق الـ 200 مليون ريال #ملهمة_العقارية @Molhimah_RE تسدل الستار على مزاد #أجدال_جدة بعد تحقيق نجاح مبهر",
    ],
  },
  {
    slug: "article-9",
    title: "إطلاق رقم لخدمة العملاء عبر واتساب",
    excerpt: "الآن يمكنكم التواصل معنا عبر الواتس اب لخدمتكم",
    date: "2024-12-01",
    category: "أخبار",
    image: "/images/interior.jpg",
    sourceUrl: "https://rawasi-sa.com/ar/article/9",
    body: ["الآن يمكنكم التواصل معنا عبر الواتس اب لخدمتكم"],
  },
  {
    slug: "article-10",
    title: "رقم إضافي للتواصل معكم",
    excerpt: "رقم اضافي للتواصل معنا لخدمتكم بشكل افضل",
    date: "2024-12-01",
    category: "أخبار",
    image: "/images/architecture.jpg",
    sourceUrl: "https://rawasi-sa.com/ar/article/10",
    body: ["رقم اضافي للتواصل معنا لخدمتكم بشكل افضل", "0592521609"],
  },
  {
    slug: "article-5",
    title: "اليوم الوطني السعودي 94",
    excerpt: "دام عزك يا وطن",
    date: "2024-09-22",
    category: "أخبار",
    image: "/images/residence.jpg",
    sourceUrl: "https://rawasi-sa.com/ar/article/5",
    body: ["دام عزك يا وطن"],
  },
  {
    slug: "article-4",
    title: "إطلاق مشروع أرتال رزيدنس بجدة",
    excerpt: "رعاية معالي وزير الشؤون البلدية والقروية والإسكان الإستاذ ماجد الحقيل ..",
    date: "2024-01-23",
    category: "أخبار",
    image: "/images/rawasi/articles/a4.jpg",
    sourceUrl: "https://rawasi-sa.com/ar/article/4",
    body: [
      "رعاية معالي وزير الشؤون البلدية والقروية والإسكان الإستاذ ماجد الحقيل ..",
      "شركة #رافع للتطوير العقاري ويمثلها المهندس رافع الغامدي يطلقون",
      "[مشروع #أرتال_رزيدنس بجدة ] مع شركة #رواسي العقارية ويمثلها الدكتور تركي اليحي",
      "بعدد 3300 وحده سكنية و 142 مبنى على مساحة 100 ألف متر مربع في جنوب جدة في مخطط أجدال",
    ],
  },
  {
    slug: "article-1",
    title: "توقيع عقد بين رواسي وساماكو",
    excerpt: "وقعت #شركة_رواسي العقارية ممثلة",
    date: "2023-10-23",
    category: "أخبار",
    image: "/images/rawasi/articles/a1.jpg",
    sourceUrl: "https://rawasi-sa.com/ar/article/1",
    body: [
      "وقعت #شركة_رواسي العقارية ممثلة",
      "بالرئيس التنفيذي/م. أحمد الشهوان ،عقد تواجد مجموعة ساماكو للسيارات، الوكيل الحصري والمعتمد لأرقى أنواع السيارات في المملكة، ومثلهم في التوقيع على العقد الوكيل الشرعي للشركة الأستاذ/ فهد بادويلان، وبحضور المحامي للشركة الأستاذ/ ريان القحطاني. ، نبارك لشركة #ساماكو تواجدهم في #صناعية_الشمال",
    ],
  },
  {
    slug: "article-2",
    title: "توقيع مذكرة تفاهم مع الوطنية للإسكان",
    excerpt:
      "وقّعت #شركة_خزام_العقارية ، و #شركة_رواسي_العقارية مذكرة تفاهم مع #شركة_الوطنية_للإسكان للاستفادة من خدمات #البناء_المستدام وتحقيق الأهداف المشتركة في مجال #الاستدامة ورفع #جودة_الحياة في مشاريع القطاع العقاري.",
    date: "2023-10-23",
    category: "أخبار",
    image: "/images/rawasi/articles/a2.jpg",
    sourceUrl: "https://rawasi-sa.com/ar/article/2",
    body: [
      "وقّعت #شركة_خزام_العقارية ، و #شركة_رواسي_العقارية مذكرة تفاهم مع #شركة_الوطنية_للإسكان للاستفادة من خدمات #البناء_المستدام وتحقيق الأهداف المشتركة في مجال #الاستدامة ورفع #جودة_الحياة في مشاريع القطاع العقاري.",
    ],
  },
  {
    slug: "article-3",
    title: "اتفاقية تعاون مع شركة رافع",
    excerpt: "خطوة جيدة في مجال المزادات العقارية في المملكة.",
    date: "2023-10-23",
    category: "أخبار",
    image: "/images/rawasi/articles/a3.jpg",
    sourceUrl: "https://rawasi-sa.com/ar/article/3",
    body: ["خطوة جيدة في مجال المزادات العقارية في المملكة."],
  },
];
