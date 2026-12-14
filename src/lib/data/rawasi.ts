// Company facts and service copy, transcribed from the live site (rawasi-sa.com/ar).
// Contact details, addresses and service descriptions are the company's own published text.
export const SITE = {
  name: "رواسي العقارية",
  legalName: "شركة رواسي العقارية",
  founded: 2007,
  phone: "00966 11 238 60 90",
  phoneHref: "tel:+966112386090",
  whatsapp: "966112386090",
  whatsappHref: "https://api.whatsapp.com/send?phone=966112386090",
  email: "info@rawasi-sa.com",
  address: "الرياض، المملكة العربية السعودية",
  hq: { lat: 24.804868, lng: 46.624611 },
  site: "https://rawasi-sa.com",
  socials: [
    { label: "إنستقرام", href: "https://instagram.com/rawasi_ksa" },
    { label: "إكس", href: "https://twitter.com/rawasi_ksa" },
    { label: "لينكدإن", href: "https://www.linkedin.com/company/%D8%B4%D8%B1%D9%83%D8%A9-%D8%B1%D9%88%D8%A7%D8%B3%D9%8A-%D8%A7%D9%84%D9%85%D8%AA%D9%82%D8%AF%D9%85%D8%A9/" },
    { label: "يوتيوب", href: "https://youtube.com/@Rawasi_ksa" },
  ],
} as const;

export const INTRO =
"رواسي العقارية هي شركة سعودية ذات مسؤولية محدودة مقرها العاصمة الرياض، تأسست في عام 2007م من قبل مجموعة من المساهمين المحليين من ذوي الخبرة الطويلة في مجالات الخدمات العقارية والعمارة والهندسة والمقاولات، وذلك للعمل في مجال الصناعة العقارية بمفهومها الشامل."

export const VISION =
"أن نكون بوابة رائدة واحترافية في صناعة التطوير العقاري وتقديم الخدمات العقارية في المملكة العربية السعودية والمنطقة."

export const MISSION =
"بناء شراكة حقيقية طويلة الأمد مع المجتمع من خلال إنتاج وتطوير مشاريع عقارية متميزة وفقًا لأعلى معايير الجودة المتاحة لخدمة احتياجات جميع الفئات."

export const STORY = [
  "على مدى السنوات العشر الماضية، بدأنا مثل جميع الشركات في هذا الزراعة المباركة وهي رواسي العقارية، التي تجلب الآن ثمارها من خلال العديد من المشاريع التطويرية والتسويقية والاستثمارية والسكنية والتجارية والصناعية.",
  "تمكنت الشركة من تنويع المنتجات مع تنفيذ خطط متوازنة لتطوير الهيكل التنظيمي والإداري لضمان فعالية الخدمات المقدمة وتأهيل واستيعاب عدد من الشباب الطموحين السعوديين الذين أصبحوا جزءًا من العاملين في الشركة وأثبتوا مهاراتهم العالية في العمل.",
  "ونحن نسعى لتقديم مستوى عالٍ في المنتجات والخدمات الممتازة التي تتوافق مع رؤية المملكة 2030.",
];

export const GOALS = [
  { title: "التطوير الحضري", body: "المساهمة في التطوير الحضري من خلال مشاريع عقارية متميزة." },
  { title: "الاهتمام بالبيئة", body: "الاهتمام بالبيئة والمساهمة في خدمة المجتمع." },
  { title: "استدامة التدفق النقدي", body: "الحفاظ على استمرارية ونمو التدفقات النقدية." },
  { title: "الابتكار", body: "تقديم منتجات استثمارية عقارية متنوعة ومبتكرة ومربحة." },
];

// Figures exactly as displayed in the counters section of the live site.
export const STATS = [
  { value: 232, label: "عميل" },
  { value: 521, label: "مشروع" },
  { value: 1463, label: "ساعة دعم" },
  { value: 15, label: "موظف" },
];

export type Service = { slug: string; title: string; body: string[] };
export const SERVICES: Service[] = [
  {
    slug: "s1", title: "الاستثمار العقاري",
    body: [
    ],
  },
  {
    slug: "s2", title: "التطوير العقاري",
    body: [
    ],
  },
  {
    slug: "s3", title: "التسويق العقاري",
    body: [
    ],
  },
  {
    slug: "s4", title: "إدارة الممتلكات",
    body: [
    ],
  },
  {
    slug: "s5", title: "إدارة صناديق التمويل",
    body: [
    ],
  },
  {
    slug: "s6", title: "الدراسات",
    body: [
    ],
  },
  {
    slug: "s7", title: "إدارة المرافق",
    body: [
    ],
  },
  {
    slug: "s8", title: "إنشاء وإدارة المحافظ العقارية والأوقاف الخاصة",
    body: [
    ],
  },
  {
    slug: "s9", title: "إدارة المشاريع",
    body: [
    ],
  },
  {
    slug: "s10", title: "الوساطة العقارية",
    body: [
    ],
  },
];

export const PARTNERS = [
  { name: "شريك 1", logo: "/images/rawasi/partners/1.png" },
  { name: "شريك 2", logo: "/images/rawasi/partners/2.png" },
  { name: "شريك 3", logo: "/images/rawasi/partners/3.png" },
  { name: "شريك 4", logo: "/images/rawasi/partners/4.png" },
  { name: "شريك 5", logo: "/images/rawasi/partners/5.png" },
];
