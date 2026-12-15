import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MapPin, ArrowDown, ArrowUpLeft } from "lucide-react";
import Link from "next/link";
import { PROJECTS, CITIES } from "@/lib/projects";
import {
  Breadcrumb,
  SectionHeading,
  EditorialImage,
  ActionLink,
} from "@/components/ui";
import { PlotMap } from "@/components/retal/plot-map";
import { getPlotMap, getSalesWhatsapp } from "@/lib/data/repository";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return { title: "المشروع" };
  return {
    title: project.title,
    description: project.desc,
    alternates: { canonical: `/ar/projects/${project.slug}` },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.desc,
      images: [project.image],
    },
  };
}

export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) notFound();
  const city = CITIES.find((c) => c.slug === p.citySlug);
  const hasPlots = Boolean(p.hasPlots);
  const [plotMap, whatsapp] = await Promise.all([
    hasPlots ? getPlotMap(p.slug) : Promise.resolve(null),
    getSalesWhatsapp(),
  ]);
  return (
    <>
      <section className="project-hero" data-rt-over="image">
        <Image
          src={p.image}
          alt={`مشروع ${p.title} - ${p.type}`}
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
            {city?.name} / {p.type}
          </span>
          <h1>{p.title}</h1>
          <p>{p.desc}</p>
          <ActionLink href={hasPlots ? "#masterplan" : "#overview"}>
            {hasPlots ? "استكشف المخطط التفاعلي" : "تعرّف على المشروع"}
          </ActionLink>
          {p.mapUrl && (
            <a
              className="button"
              href={p.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              خريطة القطعة التفاعلية
            </a>
          )}          {p.website && (
            <a
              className="button secondary"
              href={p.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              زيارة موقع المشروع
            </a>
          )}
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
          {hasPlots && <a href="#masterplan">المخطط التفاعلي</a>}
          <a href="#project-contact">تواصل معنا</a>
          {p.mapUrl && (
            <a href={p.mapUrl} target="_blank" rel="noopener noreferrer">
              خريطة القطع
            </a>
          )}
        </div>
      </nav>
      <section
        className="container project-overview section-space"
        id="overview"
      >
        <div>
          <SectionHeading
            title="تفاصيل المشروع"
            description={p.sections[0]?.heading ?? p.desc}
          />
          {p.sections[0]?.body.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </div>
        <dl className="project-facts">
          <div>
            <dt>المشروع</dt>
            <dd>{p.title}</dd>
          </div>
          {p.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
          <div>
            <dt>مجال التطوير</dt>
            <dd>{p.category}</dd>
          </div>
        </dl>
      </section>
      {p.sections.length > 1 && (
        <section className="container section-space">
          <div className="project-sections">
            {p.sections.slice(1).map((s) => (
              <div className="project-section" key={s.heading}>
                <h2>{s.heading}</h2>
                {s.body.map((t, i) => (
                  <p key={i}>{t}</p>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="container section-space" id="gallery">
        <SectionHeading
          title="من زوايا المكان."
          description="صور المشروع كما نُشرت على الموقع الرسمي لرواسي العقارية."
        />
        <div className="project-gallery">
          {p.gallery.map((src, i) => (
            <EditorialImage
              key={src}
              src={src}
              alt={`صورة ${i + 1} من مشروع ${p.title}`}
              caption={false}
            />
          ))}
        </div>
      </section>
      {plotMap && (
        <div className="rt">
          <PlotMap
            plots={plotMap.plots}
            viewBox={plotMap.viewBox}
            whatsapp={whatsapp}
            projectName={p.title}
          />
        </div>
      )}
      <section id="project-contact" className="project-contact">
        <div className="container">
          <h2>لنتحدث عن {p.title}.</h2>
          <p>ابدأ من الفكرة التي تتطلع إليها، وشاركنا اهتمامك بالمشروع.</p>
          <Link href="/ar/contact" className="button">
            تواصل مع فريق رواسي
            <ArrowUpLeft size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <div className="container back-to-projects">
        <ActionLink href="/ar#world" secondary>
          العودة إلى الخريطة
        </ActionLink>
        <ActionLink href="/ar/projects" secondary>
          العودة إلى المشاريع
        </ActionLink>
      </div>
    </>
  );
}
