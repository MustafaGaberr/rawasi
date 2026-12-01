import Link from "next/link";
import { notFound } from "next/navigation";
import { getCity, getCities, getProject, getProjects, getProjectsByCity, getPlotMap, getSalesWhatsapp } from "@/lib/data/repository";
import { projectHref } from "@/lib/projects";
import { PlotMap } from "@/components/retal/plot-map";
import { Reveal } from "@/components/retal/reveal";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ city: p.citySlug, slug: p.slug }));
}

export default async function ProjectPage({ params }: { params: Promise<{ city: string; slug: string }> }) {
  const { city, slug } = await params;
  const [c, p] = await Promise.all([getCity(city), getProject(city, slug)]);
  if (!c || !p) notFound();
  const [map, wa, sameCity] = await Promise.all([getPlotMap(p.slug), getSalesWhatsapp(), getProjectsByCity(c.slug)]);
  void getCities;
  const others = sameCity.filter((x) => x.slug !== p.slug);
  return (
    <>
      <section className="pj-hero" data-rt-over="image" style={{ backgroundImage: `url(${p.image})` }}>
        <div className="rt-wrap">
          <p className="pj-crumb"><Link href="/">الرئيسية</Link> / {c.name} / {p.title}</p>
          <h1>{p.title}</h1>
        </div>
      </section>
      <div className="rt-wrap">
        <dl className="pj-facts">
          <div><dt>الموقع</dt><dd>{c.name}، المملكة العربية السعودية</dd></div>
          <div><dt>التصنيف</dt><dd>{p.category}</dd></div>
          <div><dt>نوع المشروع</dt><dd>{p.type}</dd></div>
          <div><dt>الحالة</dt><dd>قيد التطوير</dd></div>
        </dl>
      </div>
      <section className="pj-about rt-wrap">
        <Reveal><p className="rt-eyebrow">عن المشروع</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2">{p.title} <em>في {c.name}</em></h2></Reveal>
        <Reveal delay={160}><p className="rt-lead">{p.desc}</p></Reveal>
      </section>
      <div className="rt-wrap pj-gallery">
        <img src={p.image} alt="" /><img src="/images/ph4.jpg" alt="" /><img src="/images/ph8.jpg" alt="" />
        <img src="/images/ph2.jpg" alt="" /><img src="/images/ph12.jpg" alt="" />
      </div>
      {map && <PlotMap plots={map.plots} viewBox={map.viewBox} whatsapp={wa} projectName={p.title} />}
      {others.length > 0 && (
        <section className="pj-more"><div className="rt-wrap">
          <h2 className="rt-h2">مشاريع أخرى في {c.name}</h2>
          <div className="pj-more-grid">{others.map((o) => (<Link key={o.slug} href={projectHref(o)}><img src={o.image} alt="" /><h3>{o.title}</h3></Link>))}</div>
        </div></section>
      )}
    </>
  );
}
