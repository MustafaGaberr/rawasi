"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpLeft } from "lucide-react";
import { Reveal } from "./reveal";
import { projectHref, type City, type Project } from "@/lib/projects";

/** Retal's "newcomm" block: heading and intro text only. */
export function RtNewComm({ children }: { children?: ReactNode }) {
  return (
    <section className="rt-newcomm">
      <div className="rt-wrap">
        <Reveal><p className="rt-eyebrow">المجتمعات الجديدة</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2">مشاريع تتميز بالنوعية<br />والعصرية والجودة</h2></Reveal>
        <Reveal delay={160}><p className="rt-lead">أربعة مشاريع: بالم هيلز في القصيم، وصناعية الشمال في الرياض، وأجدال جدة وأبيان نورث في جدة، بين التطوير السكني والصناعي ومتعدد الاستخدامات، تجمعها رؤية واحدة لجودة المكان.</p></Reveal>
        {children}
      </div>
    </section>
  );
}

/** Promotional card photography per project (plan drawings and old-site aerials are not used as cards). */
const CARD_IMG: Record<string, string> = {
  ajdal: "/images/projects/ajdal.jpg",
  "north-industrial": "/images/projects/north-industrial.jpg",
  "palm-hills": "/images/projects/palm-hills.jpg",
  "abyan-north": "/images/projects/abyan-north.jpg",
};

/** Projects: three real projects in one clean row (no looped copies, so the order always reads as is). */
export function RtProjects({ projects, cities }: { projects: Project[]; cities: City[] }) {
  const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name ?? "";
  return (
    <ul className="rt-pgrid">
      {projects.map((p, i) => (
        <li className="rt-card" key={p.slug}>
          <Reveal delay={i * 90}>
            <Link href={projectHref(p)} draggable={false}>
              <div className="rt-card-img">
                <img src={CARD_IMG[p.slug] ?? p.image} alt="" loading="lazy" draggable={false} />
              </div>
              <div className="rt-card-copy">
                <div>
                  <p className="rt-card-type">{p.type}</p>
                  <h3>{p.title}</h3>
                  <span>{cityName(p.citySlug)}</span>
                </div>
                <span className="rt-card-arrow" aria-hidden="true"><ArrowUpLeft size={18} /></span>
              </div>
            </Link>
            {p.website && (
              <a className="rt-card-site" href={p.website} target="_blank" rel="noopener noreferrer">
                زيارة موقع المشروع
              </a>
            )}
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
