import Link from "next/link";
import { notFound } from "next/navigation";
import { getCity, getCities, getProject, getProjects, getProjectsByCity, getPlotMap, getSalesWhatsapp } from "@/lib/data/repository";
import { projectHref } from "@/lib/projects";
import { getProjectDetail } from "@/lib/project-detail";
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
  const d = getProjectDetail(p);
  const others = sameCity.filter((x) => x.slug !== p.slug);
  return (
    <>
      <section className="pj-hero" data-rt-over="image">
        <div className="pj-hero-bg" style={{ backgroundImage: `url(${p.image})` }} />
        <div className="pj-hero-shade" />
        <div className="pj-hero-title">
          <p className="pj-city"><span />{c.name}</p>
          <h1>{p.title}</h1>
        </div>
        <div className="pj-strip">
          <div className="pj-strip-thumb" style={{ backgroundImage: `url(${d.gallery[1]})` }}>
            <button className="pj-play" aria-label="تشغيل الفيديو"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></button>
          </div>
          <div className="pj-strip-text"><h2>{d.neighborhoodTitle}</h2><p>{p.desc}</p></div>
        </div>
      </section>
      <section className="pj-about rt-wrap">
        <div className="pj-about-txt">
          <Reveal><p className="rt-eyebrow">عن المشروع</p></Reveal>
          <Reveal delay={80}><h2 className="rt-h2">{p.title} <em>في {c.name}</em></h2></Reveal>
          <Reveal delay={160}><p className="rt-lead">{d.tagline}</p></Reveal>
          <Reveal delay={220}><div className="pj-btns"><a href="#brochure">بروشور المشروع</a><a className="pj-btn-o" href="#brochure-c">بروشور المجتمع</a></div></Reveal>
        </div>
        <dl className="pj-stats">
          {d.stats.map((x) => (<div key={x.label}><dd>{x.value.toLocaleString("en-US")}</dd><dt>{x.label}</dt></div>))}
        </dl>
      </section>
      <section className="pj-models">
        <div className="rt-wrap">
          <Reveal><p className="rt-eyebrow">نماذج المشروع</p></Reveal>
          <Reveal delay={80}><h2 className="rt-h2">تعرّف على <em>أنواع مجتمعاتنا</em></h2></Reveal>
          <div className="pj-model-row">
            {d.models.map((m) => (
              <article key={m.name} className="pj-model">
                <img src={m.image} alt="" loading="lazy" />
                <div className="pj-model-b">
                  <h3>{m.name}</h3>
                  <ul>
                    <li><b>{m.land} م²</b><span>مساحة الأرض</span></li>
                    <li><b>{m.build} م²</b><span>مساحة البناء</span></li>
                    <li><b>{m.floors}</b><span>الطوابق</span></li>
                    <li><b>{m.beds}</b><span>عدد غرف النوم</span></li>
                  </ul>
                  {m.tour && <a className="pj-tour" href="#tour">الجولة الافتراضية</a>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <div className="rt-wrap pj-gallery">{d.gallery.map((g, i) => (<img key={i} src={g} alt="" loading="lazy" />))}</div>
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
