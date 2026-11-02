import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MapPin, ArrowDown, ArrowUpLeft } from "lucide-react";
import Link from "next/link";
import { projects } from "@/lib/content";
import {
  Breadcrumb,
  SectionHeading,
  EditorialImage,
  ActionLink,
} from "@/components/ui";
import { Masterplan } from "@/components/masterplan";
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: projects.find((p) => p.slug === slug)?.title ?? "المشروع" };
}
export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  if (!p) notFound();
  const ajdal = slug === "ajdal";
  return (
    <>
      <section className="project-hero">
        <Image
          src={p.image}
          alt={`صورة معمارية توضيحية لفئة ${p.category} وليست صورة رسمية للمشروع`}
          fill
          priority
          sizes="100vw"
        />
        <div className="project-hero-overlay" />
        <div className="container project-hero-content">
          <Breadcrumb
            current={p.title}
            parent={{ label: "مشاريعنا", href: "/ar/projects" }}
          />
          <span className="project-location">
            <MapPin size={16} aria-hidden="true" />
            {p.city} / {p.type}
          </span>
          <h1>{p.title}</h1>
          <p>
            {ajdal
              ? "مساحات تتسع للرؤية. ومكان يحتضن الإمكانات."
              : p.description}
          </p>
          <ActionLink href={ajdal ? "#masterplan" : "#overview"}>
            {ajdal ? "استكشف المخطط التصوري" : "تعرّف على المشروع"}
          </ActionLink>
          <span className="project-image-note">
            تصور لواجهة المشروع · الصورة توضيحية
          </span>
        </div>
        <a
          className="project-scroll"
          href="#overview"
          aria-label="انتقل إلى نبذة المشروع"
        >
          <ArrowDown size={21} />
        </a>
      </section>
      <nav className="project-subnav" aria-label="أقسام المشروع">
        <div className="container">
          <a href="#overview">عن المشروع</a>
          <a href="#gallery">معرض الصور</a>
          {ajdal && <a href="#masterplan">المخطط التفاعلي</a>}
          <a href="#project-contact">تواصل معنا</a>
        </div>
      </nav>
      <section
        className="container project-overview section-space"
        id="overview"
      >
        <div>
          <SectionHeading
            title={ajdal ? "هنا، تبدأ حكاية المكان." : "مكان يحمل إمكاناته."}
            description={p.description}
          />
          <p>
            عرض أولي للتعريف بالمشروع ومجال استخدامه. تُستكمل معلومات الموقع
            التفصيلية والمرافق والملفات بعد اعتمادها من رواسي.
          </p>
        </div>
        <dl className="project-facts">
          <div>
            <dt>المشروع</dt>
            <dd>{p.title}</dd>
          </div>
          <div>
            <dt>المدينة</dt>
            <dd>{p.city}</dd>
          </div>
          <div>
            <dt>مجال التطوير</dt>
            <dd>{p.category}</dd>
          </div>
          <div>
            <dt>بيانات العرض التجاري</dt>
            <dd>بانتظار الاعتماد</dd>
          </div>
        </dl>
      </section>
      {ajdal && (
        <section className="unit-categories">
          <div className="container unit-layout">
            <SectionHeading
              title="مساحات لوجهات مختلفة."
              description="يعرض المحتوى المقدم فئتين رئيسيتين من استخدامات الأراضي في مخطط أجدال."
            />
            <div className="unit-types">
              <div>
                <span>سكني</span>
                <h3>مساحة لحياة تتشكل.</h3>
                <p>
                  أراضٍ سكنية ضمن نطاق المشروع. التفاصيل والمساحات الرسمية
                  بانتظار ملفات المشروع المعتمدة.
                </p>
              </div>
              <div>
                <span>تجاري</span>
                <h3>أفق للأعمال والاستثمار.</h3>
                <p>
                  أراضٍ تجارية ضمن المشروع. لا يتضمن هذا العرض وحدات متاحة للبيع
                  أو بيانات تسعير.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
      <section className="container section-space" id="gallery">
        <SectionHeading
          title="من زوايا المكان."
          description="معاينة لتصميم معرض المشروع. جميع الصور أدناه توضيحية لحين توفير الصور الرسمية المعتمدة."
        />
        <div className="project-gallery">
          <EditorialImage
            src={p.image}
            alt="صورة معمارية توضيحية لمعرض المشروع"
          />
          <EditorialImage
            src="/images/interior.jpg"
            alt="تفصيل داخلي توضيحي وليس من المشروع"
          />
        </div>
      </section>
      {ajdal && <Masterplan />}
      <section id="project-contact" className="project-contact">
        <div className="container">
          <h2>لنتحدث عن {p.title}.</h2>
          <p>ابدأ من الفكرة التي تتطلع إليها، وشاركنا اهتمامك بالمشروع.</p>
          <Link href="/ar#contact" className="button">
            انتقل إلى نموذج التواصل
            <ArrowUpLeft size={18} aria-hidden="true" />
          </Link>
          <small>نموذج التواصل للمعاينة المحلية فقط.</small>
        </div>
      </section>
      <div className="container back-to-projects">
        <ActionLink href="/ar/projects" secondary>
          العودة إلى المشاريع
        </ActionLink>
      </div>
    </>
  );
}
