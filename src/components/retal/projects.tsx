"use client";
import Link from "next/link";
import { Reveal } from "./reveal";
import { projectHref, type City, type Project } from "@/lib/projects";

/** Retal's "newcomm" block: heading and intro text only. */
export function RtNewComm() {
  return (
    <section className="rt-newcomm">
      <div className="rt-wrap">
        <Reveal><p className="rt-eyebrow">المجتمعات الجديدة</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2">مشاريع تتميز بالنوعية<br />والعصرية والجودة</h2></Reveal>
        <Reveal delay={160}><p className="rt-lead">ثلاثة مشاريع في جدة والرياض والقصيم، بين التطوير السكني والصناعي ومتعدد الاستخدامات، تجمعها رؤية واحدة لجودة المكان.</p></Reveal>
      </div>
    </section>
  );
}

/** Promotional card photography per project (plan drawings and old-site aerials are not used as cards). */
const CARD_IMG: Record<string, string> = {
  ajdal: "/images/ph8.jpg",
  "north-industrial": "/images/logistics.jpg",
  "palm-hills": "/images/ph3.jpg",
};

/** Projects: three real projects in one clean row (no looped copies, so the order always reads as is). */
export function RtProjects({ projects, cities }: { projects: Project[]; cities: City[] }) {
  const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name ?? "";
  return (
    <section className="rt-projects">
      <div className="rt-wrap">
        <ul className="rt-pgrid">
          {projects.map((p, i) => (
            <li className="rt-card" key={p.slug}>
              <Reveal delay={i * 90}>
                <Link href={projectHref(p)} draggable={false}>
                  <div className="rt-card-img">
                    <img src={CARD_IMG[p.slug] ?? p.image} alt={p.title} loading="lazy" draggable={false} />
                  </div>
                  <h3>{p.title}</h3>
                  <span>{cityName(p.citySlug)}</span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
