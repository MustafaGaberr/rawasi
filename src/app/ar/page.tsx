import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpLeft,
  Building2,
  Layers3,
  Warehouse,
  MoveUpLeft,
} from "lucide-react";
import {
  ActionLink,
  SectionHeading,
  ProjectCard,
  EditorialImage,
  MediaCard,
} from "@/components/ui";
import { Contact } from "@/components/contact";
import { PlanPreview } from "@/components/masterplan";
import { projects, media } from "@/lib/content";
import { INTRO, SERVICES, SITE, STATS, VISION } from "@/lib/data/rawasi";

export const metadata: Metadata = {
  alternates: { canonical: "/ar" },
  description:
    "رواسي العقارية: مشاريع في جدة والرياض والقصيم، وخدمات التطوير والاستثمار وإدارة الممتلكات منذ 2007.",
};

export default function Home() {
  return (
    <>
      <section className="home-hero">
        <div className="hero-picture">
          <Image
            src="/images/rawasi/projects/p2-1.jpg"
            alt="مشروع أجدال جدة لرواسي العقارية"
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className="hero-tint" />
        <div className="container hero-content">
          <div className="hero-copy">
            <h1>
              ثبات الجذور.
              <br />
              واتساع الرؤية.
            </h1>
            <p>
              نطوّر المكان لنمنح الحياة أفقًا أرحب.
              <br />
              وجهات سكنية واستثمارية، برؤية رواسي العقارية.
            </p>
            <ActionLink href="/ar/projects">اكتشف مشاريعنا</ActionLink>
          </div>
          <div className="hero-caption">
            <span>رواسي العقارية</span>
            <span>تأسست {SITE.founded} · الرياض</span>
          </div>
        </div>
        <div className="hero-bottom container">
          <a href="#introduction" className="scroll-link">
            <ArrowDown size={18} aria-hidden="true" />
            اكتشف رواسي
          </a>
          <span>مشروع أجدال جدة</span>
        </div>
      </section>
      <section className="intro-section container" id="introduction">
        <div className="intro-copy">
          <h2>
            نبني امتدادًا
            {" "}
            <br />
            لطموحاتك.
          </h2>
          <p>{INTRO}</p>
          <Link className="text-link" href="/ar/about">
            تعرّف على رواسي
            <ArrowUpLeft size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="intro-aside">
          <span className="architectural-line" />
          <p>{VISION}</p>
          <span className="aside-caption">السكن · الاستثمار · الصناعة</span>
        </div>
      </section>
      <section className="projects-section section-space">
        <div className="container">
          <SectionHeading
            title="وجهات تحمل رؤيتنا."
            description="ثلاثة مشاريع في جدة والرياض والقصيم، يجمعها اهتمام واحد: صناعة مكان يلائم تطلعات من يعيش فيه ويستثمر به."
          />
          <div className="featured-projects">
            {projects.map((p, i) => (
              <ProjectCard project={p} large={i === 0} key={p.slug} />
            ))}
          </div>
          <div className="section-tail">
            <ActionLink href="/ar/projects" secondary>
              استكشف جميع المشاريع
            </ActionLink>
            <span>تعرّف على مجالات التطوير لدى رواسي</span>
          </div>
        </div>
      </section>
      <section className="sectors-section section-space container">
        <div className="sector-picture">
          <EditorialImage
            src="/images/rawasi/projects/p3-1.jpg"
            alt="مشروع صناعية الشمال لرواسي العقارية"
            caption={false}
          />
        </div>
        <div className="sector-content">
          <SectionHeading
            title="تنوع في الوجهات. اتساق في الرؤية."
            description="محفظة تتسع لتطلعات الأسرة واحتياجات المستثمر وقطاع الأعمال."
          />
          <div className="sector-list">
            {[
              {
                title: "تطوير سكني",
                desc: "مخططات ومجتمعات تعطي تفاصيل الحياة اليومية مكانتها.",
                icon: Building2,
                category: "سكني",
              },
              {
                title: "تطوير متعدد الاستخدامات",
                desc: "تخطيط للأرض ينظر إلى الإمكانات التي يحملها المكان.",
                icon: Layers3,
                category: "متعدد الاستخدامات",
              },
              {
                title: "تطوير صناعي",
                desc: "مساحات للأعمال تدعم الحركة وكفاءة التشغيل.",
                icon: Warehouse,
                category: "صناعي",
              },
            ].map((s) => (
              <Link
                href={`/ar/projects?category=${encodeURIComponent(s.category)}`}
                className="sector-row"
                key={s.title}
              >
                <s.icon size={28} strokeWidth={1.2} aria-hidden="true" />
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
                <MoveUpLeft size={20} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="services-home section-space">
        <div className="container">
          <SectionHeading
            title="خدماتنا المتميزة"
            description="من دراسة الفرصة إلى إدارة المرفق، عشر خدمات تغطي رحلة الأصل العقاري."
          />
          <div className="services-strip">
            {SERVICES.slice(0, 6).map((s) => (
              <Link href={`/ar/services#${s.slug}`} key={s.slug}>
                {s.title}
                <ArrowUpLeft size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
          <div className="section-tail">
            <ActionLink href="/ar/services" secondary>
              كل الخدمات
            </ActionLink>
          </div>
        </div>
      </section>
      <section className="values-section">
        <div className="container values-layout">
          <SectionHeading
            title="المكان الجيد، نتيجة رؤية واضحة."
            description="تطوير يبدأ بقراءة احتياجات المكان، ويستمر بالاهتمام بالتفاصيل التي تصنع قيمته."
            light
          />
          <div className="value-list">
            <div>
              <h3>اختيار مدروس للمكان</h3>
              <p>
                نفكر في علاقة المشروع بمحيطه، وفي ما يضيفه إلى حياة مستخدميه.
              </p>
            </div>
            <div>
              <h3>تخطيط يضع الإنسان أولًا</h3>
              <p>
                مساحات تتكامل فيها متطلبات الاستخدام مع تجربة الحياة اليومية.
              </p>
            </div>
            <div>
              <h3>نظرة تتجاوز اليوم</h3>
              <p>من السكن إلى الأعمال، نمنح كل قطاع منهجًا يلائم طبيعته.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="container section-space">
        <SectionHeading
          title="استكشف التفاصيل. كوّن رؤيتك."
          description="مخطط تفاعلي يوضح قطع الأراضي وحالتها في مشروع أجدال جدة."
        />
        <PlanPreview />
      </section>
      <section className="container section-space">
        <div className="stats-row">
          {STATS.map((s) => (
            <div className="stat" key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="media-home section-space">
        <div className="container">
          <SectionHeading
            title="من رواسي، وعن المكان."
            description="آخر أخبار الشركة ومشاريعها من المركز الإعلامي."
          />
          <div className="home-media-grid">
            {media.slice(0, 3).map((m) => (
              <MediaCard key={m.id} item={m} />
            ))}
          </div>
          <div className="section-tail">
            <ActionLink href="/ar/media" secondary>
              المركز الإعلامي
            </ActionLink>
          </div>
        </div>
      </section>
      <Contact />
    </>
  );
}
