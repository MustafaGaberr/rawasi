import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MapPin, ArrowDown, ArrowUpLeft } from "lucide-react";
import Link from "next/link";
import { PROJECTS, CITIES } from "@/lib/projects";
import { Breadcrumb } from "@/components/ui";
import { Gallery } from "@/components/project-gallery";
import { PlotMap } from "@/components/retal/plot-map";
import { getPlotMap } from "@/lib/data/repository";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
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

export default async function ProjectDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) notFound();
  const city = CITIES.find((c) => c.slug === p.citySlug);
  const plotMap = p.hasPlots ? await getPlotMap(p.slug) : null;
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];
  return (
    <>
      <section className="project-cover night">
        <Image src={p.image} alt={p.title} fill priority sizes="100vw" />
        <div className="frame">
          <Breadcrumb current={p.title} parent={{ label: "مشاريعنا", href: "/ar/projects" }} />
          <div>
            <p>
              <MapPin size={18} />
              {city?.name} · {p.type}
            </p>
            <h1>{p.title}</h1>
          </div>
          <a href={plotMap ? "#masterplan" : "#overview"} className="line-link">
            {plotMap ? "استكشف المخطط التفاعلي" : "تعرّف على المشروع"}
            <ArrowDown size={20} />
          </a>
        </div>
      </section>
      <nav className="local-links" aria-label="أقسام المشروع">
        <div className="frame">
          <a href="#overview">عن المشروع</a>
          {plotMap && <a href="#masterplan">المخطط التفاعلي</a>}
          <a href="#gallery">معرض الصور</a>
          <a href="#project-contact">تواصل معنا</a>
        </div>
      </nav>
      <section className="frame details-overview" id="overview">
        <article>
          <p className="kicker">عن المشروع</p>
          <h2>{p.desc.split("الموقع الرسمي للمشروع")[0]}</h2>
          {p.sections.map((s, i) => (
            <details key={s.heading} open={i === 0}>
              <summary>{s.heading}</summary>
              {s.body.map((t, j) => (
                <p key={j}>{t}</p>
              ))}
            </details>
          ))}
        </article>
        <aside>
          <dl>
            {[...p.facts, { label: "مجال التطوير", value: p.category }].map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value === "Private" ? "ملكية خاصة" : f.value}</dd>
              </div>
            ))}
          </dl>
          <a
            className="line-link"
            href={`https://www.google.com/maps?q=${p.lat},${p.lng}`}
            target="_blank"
            rel="noreferrer"
          >
            الموقع على الخريطة <ArrowUpLeft size={18} />
          </a>
          {p.website && (
            <a className="line-link" href={p.website} target="_blank" rel="noreferrer">
              موقع المشروع <ArrowUpLeft size={18} />
            </a>
          )}
          {p.mapUrl && (
            <a className="line-link" href={p.mapUrl} target="_blank" rel="noreferrer">
              خريطة القطع الخارجية <ArrowUpLeft size={18} />
            </a>
          )}
        </aside>
      </section>
      {plotMap && (
        <div id="masterplan">
          <PlotMap plots={plotMap.plots} viewBox={plotMap.viewBox} projectName={p.title} />
        </div>
      )}
      <section className="frame spread" id="gallery">
        <div className="spread-head">
          <h2>معرض الصور</h2>
        </div>
        <Gallery images={p.gallery} title={p.title} />
      </section>
      <section id="project-contact" className="frame outreach">
        <h2>استفسر عن {p.title}</h2>
        <Link className="line-link" href={"/ar/contact?project=" + p.slug}>
          تواصل مع فريق رواسي <ArrowUpLeft />
        </Link>
      </section>
      <div className="frame continue">
        <Link className="line-link" href="/ar/projects">
          كل المشاريع <ArrowUpLeft />
        </Link>
        <Link className="line-link" href="/ar#world">
          خريطة المشاريع <MapPin size={18} />
        </Link>
        <Link className="line-link" href={"/ar/projects/" + next.slug}>
          التالي، {next.title} <ArrowUpLeft />
        </Link>
      </div>
    </>
  );
}
