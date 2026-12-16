import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Building2, Mail, MapPin, Phone, Search, ShieldCheck, TrendingUp } from "lucide-react";
import { getArticles, getCities, getProjects } from "@/lib/data/repository";
import styles from "./preview.module.css";

export const metadata = {
  title: "معاينة الرئيسية — الاتجاه الجديد",
  description: "صفحة معاينة لتصميم الرئيسية الجديد بهوية رواسي الزرقاء.",
  robots: { index: false, follow: false },
};

const WHY = [
  { icon: MapPin, title: "مواقع مختارة", body: "أرض مختارة على معايير الوصول والطلب، قبل أي رسم أو تصميم." },
  { icon: Building2, title: "تخطيط متكامل", body: "طرق ومرافق وخدمات تُنجز مع المشروع لا بعده." },
  { icon: ShieldCheck, title: "التزام ومستندات", body: "تراخيص وعقود واضحة، وحالة كل قطعة موثّقة." },
  { icon: TrendingUp, title: "قيمة على المدى الطويل", body: "تطوير يدير الأصل، لا يبيع أرضًا فقط." },
];

const SERVICES = [
  { n: "01", title: "التطوير العقاري", body: "من دراسة الفرصة إلى تسليم المجتمع: تخطيط، تراخيص، تنفيذ، وتسويق." },
  { n: "02", title: "الاستثمار وإدارة الأصول", body: "هياكل استثمارية وصناديق تطوير مع شركاء مرخّصين." },
  { n: "03", title: "إدارة الأملاك والخدمات", body: "تشغيل المرافق، الصيانة، وخدمة الملاك بعد التسليم." },
];

export default async function PreviewHome() {
  const [projects, cities, articles] = await Promise.all([getProjects(), getCities(), getArticles(3)]);
  const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name ?? "";

  return (
    <div className={styles.pv} dir="rtl" lang="ar">
      {/* ---------- nav ---------- */}
      <header className={styles.navWrap}>
        <nav className={styles.nav}>
          <Link href="/ar" className={styles.logo}>
            <span className={styles.logoMark}>ر</span>
            رواسي
          </Link>
          <div className={styles.navLinks}>
            <span className={styles.navOn}>المشاريع</span>
            <span>عالم رواسي</span>
            <span>الوسائط</span>
            <span>عن الشركة</span>
          </div>
          <div className={styles.navActions}>
            <button className={styles.btnGhost}>تسجيل دخول</button>
            <button className={styles.btn}>احجز معاينة</button>
          </div>
        </nav>
      </header>

      {/* ---------- hero ---------- */}
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <span className={styles.eyebrow}>شركة سعودية للتطوير والاستثمار العقاري · منذ 2007</span>
          <h1 className={styles.h1}>ثبات الجذور واتساع الرؤية</h1>
          <p className={styles.lede}>
            مجتمعات متكاملة في جدة والرياض والقصيم، مبنية على تخطيط مدروس ومواقع مختارة، ومدارة بفريق
            يعرف كل قطعة أرض قبل أن يبيعها.
          </p>

          <div className={styles.searchPill}>
            <div className={styles.searchField}>
              <span className={styles.searchLabel}>المدينة</span>
              <span className={styles.searchValue}>كل المدن</span>
            </div>
            <div className={styles.searchField}>
              <span className={styles.searchLabel}>نوع المشروع</span>
              <span className={styles.searchValue}>سكني وتجاري</span>
            </div>
            <button className={styles.searchBtn} aria-label="ابحث">
              <Search size={20} strokeWidth={2.2} />
            </button>
          </div>

          <div className={styles.stats}>
            <div>
              <b>{projects.length}</b>
              <span>مشاريع</span>
            </div>
            <div>
              <b>{cities.length}</b>
              <span>مدن</span>
            </div>
            <div>
              <b>2007</b>
              <span>سنة التأسيس</span>
            </div>
            <div>
              <b>455</b>
              <span>مليون ريال استثمارات أجدال المتوقعة</span>
            </div>
          </div>
        </div>

        <div className={styles.heroArt}>
          <Image
            src="/images/projects/ajdal.jpg"
            alt="مشروع أجدال جدة"
            fill
            sizes="(max-width: 900px) 100vw, 620px"
            className={styles.heroImg}
            priority
          />
          <div className={styles.heroCard}>
            <span className={styles.heroCardTop}>أجدال جدة</span>
            <b>مخطط متعدد الاستخدامات</b>
            <span className={styles.heroCardMeta}>جدة · أكثر من مليون م²</span>
          </div>
          <div className={styles.heroBadge}>متاح الآن</div>
        </div>
      </section>

      {/* ---------- about ---------- */}
      <section className={styles.about}>
        <div className={styles.aboutText}>
          <span className={styles.sectionTag}>عن الشركة</span>
          <h2 className={styles.h2}>نطوّر الأرض إلى مجتمع</h2>
          <p>
            رواسي العقارية شركة سعودية تأسست عام 2007 في الرياض، تعمل في التطوير والاستثمار والخدمات
            العقارية. نتعامل مع الأرض كمشروع حياة كامل: طرق ومرافق وخدمات ومساحات مشتركة، قبل أن تكون
            قطعًا تُباع.
          </p>
        </div>
        <div className={styles.aboutGrid}>
          <div className={styles.aboutCell}>
            <b>2007</b>
            <span>التأسيس في الرياض</span>
          </div>
          <div className={styles.aboutCell}>
            <b>3</b>
            <span>مدن: جدة، الرياض، القصيم</span>
          </div>
          <div className={styles.aboutCell}>
            <b>1M+</b>
            <span>متر مربع في أجدال وحده</span>
          </div>
        </div>
      </section>

      {/* ---------- projects ---------- */}
      <section className={styles.projects}>
        <div className={styles.sectionHead}>
          <div>
            <span className={styles.sectionTag}>المجتمعات الجديدة</span>
            <h2 className={styles.h2}>مشاريعنا</h2>
          </div>
          <Link href="/ar/projects" className={styles.link}>
            كل المشاريع
            <ArrowLeft size={16} />
          </Link>
        </div>

        <div className={styles.projectGrid}>
          {projects.slice(0, 4).map((p) => (
            <article key={p.slug} className={styles.projectCard}>
              <div className={styles.projectThumb}>
                <Image
                  src={p.image}
                  alt={p.title}
                  fill
                  sizes="(max-width: 900px) 100vw, 400px"
                  className={styles.projectImg}
                />
                <span className={styles.chipOnImage}>{p.category}</span>
              </div>
              <div className={styles.projectBody}>
                <div className={styles.projectMeta}>
                  <MapPin size={14} />
                  {cityName(p.citySlug)}
                </div>
                <h3 className={styles.h3}>{p.title}</h3>
                <p className={styles.projectDesc}>{p.desc}</p>
                <Link href={`/ar/projects/${p.slug}`} className={styles.projectLink}>
                  تفاصيل المشروع
                  <ArrowLeft size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- map ---------- */}
      <section className={styles.mapSection}>
        <div className={styles.mapText}>
          <span className={styles.sectionTag}>عالم رواسي</span>
          <h2 className={styles.h2}>خريطة المشاريع</h2>
          <p>ثلاث مدن، وأربعة مشاريع، وكل مشروع بموقعه وتفاصيله ومستنداته.</p>
          <ul className={styles.cityList}>
            {cities.map((c) => (
              <li key={c.slug}>
                <span className={styles.cityDot} />
                {c.name}
                <em>{projects.filter((p) => p.citySlug === c.slug).length} مشاريع</em>
              </li>
            ))}
          </ul>
          <button className={styles.btn}>افتح الخريطة التفاعلية</button>
        </div>

        <div className={styles.mapPanel}>
          <svg viewBox="0 0 600 460" className={styles.mapSvg} aria-hidden="true">
            <defs>
              <linearGradient id="land" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#E6F1F5" />
                <stop offset="1" stopColor="#F4F8FA" />
              </linearGradient>
            </defs>
            <rect width="600" height="460" fill="#F4F8FA" />
            <g stroke="#D7E4E9" strokeWidth="1">
              {Array.from({ length: 11 }).map((_, i) => (
                <line key={`v${i}`} x1={i * 60} y1="0" x2={i * 60} y2="460" />
              ))}
              {Array.from({ length: 9 }).map((_, i) => (
                <line key={`h${i}`} x1="0" y1={i * 60} x2="600" y2={i * 60} />
              ))}
            </g>
            <path
              d="M120 300c-20-40 6-96 58-118 44-19 66-56 116-52 40 3 62 34 96 40 40 7 78-6 96 24 20 34-6 70-30 96-24 27-26 62-64 74-40 13-74-8-110-4-44 5-74 26-108 12-22-9-42-42-54-72z"
              fill="url(#land)"
              stroke="#BFD4DC"
              strokeWidth="1.5"
            />
            <g>
              <circle cx="372" cy="212" r="7" fill="#007597" />
              <circle cx="372" cy="212" r="18" fill="none" stroke="#007597" strokeOpacity=".35" />
              <circle cx="180" cy="330" r="7" fill="#007597" />
              <circle cx="180" cy="330" r="18" fill="none" stroke="#007597" strokeOpacity=".35" />
              <circle cx="288" cy="156" r="7" fill="#D9A227" />
              <circle cx="288" cy="156" r="18" fill="none" stroke="#D9A227" strokeOpacity=".4" />
            </g>
            <g fill="#0B2A33" fontSize="15" fontFamily="IBM Plex Sans Arabic, sans-serif">
              <text x="372" y="188" textAnchor="middle">الرياض</text>
              <text x="180" y="306" textAnchor="middle">جدة</text>
              <text x="288" y="132" textAnchor="middle">القصيم</text>
            </g>
          </svg>
          <span className={styles.mapNote}>خريطة توضيحية — الموقع التفاعلي في صفحة عالم رواسي</span>
        </div>
      </section>

      {/* ---------- why ---------- */}
      <section className={styles.why}>
        <div className={styles.sectionHead}>
          <div>
            <span className={styles.sectionTag}>لماذا رواسي</span>
            <h2 className={styles.h2}>أربعة أسباب تُقاس بالمستندات</h2>
          </div>
        </div>
        <div className={styles.whyGrid}>
          {WHY.map(({ icon: Icon, title, body }) => (
            <div key={title} className={styles.whyCard}>
              <span className={styles.iconTile}>
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <h3 className={styles.h3}>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- services ---------- */}
      <section className={styles.services}>
        <div className={styles.sectionHead}>
          <div>
            <span className={styles.sectionTag}>خدماتنا</span>
            <h2 className={styles.h2}>من الفرصة إلى التشغيل</h2>
          </div>
          <Link href="/ar/services" className={styles.link}>
            كل الخدمات
            <ArrowLeft size={16} />
          </Link>
        </div>
        <div className={styles.serviceGrid}>
          {SERVICES.map((s) => (
            <div key={s.n} className={styles.serviceCard}>
              <span className={styles.serviceNum}>{s.n}</span>
              <h3 className={styles.h3}>{s.title}</h3>
              <p>{s.body}</p>
              <span className={styles.serviceArrow}>
                <ArrowLeft size={16} />
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- articles ---------- */}
      <section className={styles.news}>
        <div className={styles.sectionHead}>
          <div>
            <span className={styles.sectionTag}>الوسائط</span>
            <h2 className={styles.h2}>آخر الأخبار</h2>
          </div>
          <Link href="/ar/media" className={styles.link}>
            كل المقالات
            <ArrowLeft size={16} />
          </Link>
        </div>
        <div className={styles.newsGrid}>
          {articles.map((a) => (
            <article key={a.slug} className={styles.newsCard}>
              <div className={styles.newsThumb}>
                <Image src={a.image} alt={a.title} fill sizes="(max-width: 900px) 100vw, 380px" className={styles.projectImg} />
              </div>
              <div className={styles.newsBody}>
                <span className={styles.newsDate}>{a.category}</span>
                <h3 className={styles.h3}>{a.title}</h3>
                <p>{a.excerpt}</p>
                <Link href={`/ar/media/${a.slug}`} className={styles.projectLink}>
                  اقرأ
                  <ArrowLeft size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- cta ---------- */}
      <section className={styles.cta}>
        <div>
          <h2 className={styles.h2Light}>احجز معاينة في مشروعك القادم</h2>
          <p>فريق رواسي يستقبلك في مكتب الرياض أو في موقع المشروع.</p>
        </div>
        <div className={styles.ctaActions}>
          <a href="tel:+966112386090" className={styles.ctaPhone}>
            <Phone size={18} />
            <bdi>011 238 6090</bdi>
          </a>
          <button className={styles.btnGold}>احجز الآن</button>
        </div>
      </section>

      {/* ---------- footer ---------- */}
      <footer className={styles.footer}>
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <span className={styles.logoMark}>ر</span>
            <div>
              <b>رواسي العقارية</b>
              <p>شركة سعودية للتطوير والاستثمار العقاري، تأسست عام 2007 ومقرها الرياض.</p>
            </div>
          </div>
          <div className={styles.footerCol}>
            <b>المشاريع</b>
            {projects.map((p) => (
              <Link key={p.slug} href={`/ar/projects/${p.slug}`}>
                {p.title}
              </Link>
            ))}
          </div>
          <div className={styles.footerCol}>
            <b>الشركة</b>
            <Link href="/ar/about">عن الشركة</Link>
            <Link href="/ar/services">خدماتنا</Link>
            <Link href="/ar/partners">شركاؤنا</Link>
            <Link href="/ar/contact">اتصل بنا</Link>
          </div>
          <div className={styles.footerCol}>
            <b>تواصل</b>
            <span>
              <Phone size={14} /> <bdi>011 238 6090</bdi>
            </span>
            <span>
              <Mail size={14} /> <bdi>info@rawasi-sa.com</bdi>
            </span>
            <span>
              <MapPin size={14} /> الرياض، السعودية
            </span>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span>
            © <bdi>{new Date().getFullYear()}</bdi> رواسي العقارية
          </span>
          <span>صفحة معاينة تصميم — غير مرتبطة بالموقع الحالي</span>
        </div>
      </footer>
    </div>
  );
}
