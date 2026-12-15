"use client";
import { useRef } from "react";
import Link from "next/link";
import { Reveal } from "./reveal";
import { useWarm } from "./use-warm";
import { useTransformRail } from "./use-transform-rail";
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

/** Retal's "projects-section": horizontal rail of project cards. */
export function RtProjects({ projects, cities }: { projects: Project[]; cities: City[] }) {
  const warm = useWarm();
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  // Mock data is short; repeat it so the rail always overflows and can auto-advance.
  const base = projects.length ? Array.from({ length: Math.max(projects.length, 10) }, (_, i) => projects[i % projects.length]) : [];
  const items = [0, 1, 2].flatMap((c) => base.map((it, i) => ({ it, i: c * base.length + i, c })));
  const rail = useTransformRail(view, track, bar, ".rt-card", base.length, { interval: 3000 });
  const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name ?? "";
  return (
    <section className="rt-projects">
      <div
        className="rt-rail" ref={view}
        onMouseEnter={() => rail.current.pause(true)}
        onMouseLeave={() => rail.current.pause(false)}
        onClickCapture={(e) => { if (rail.current.moved) { e.preventDefault(); e.stopPropagation(); rail.current.moved = false; } }}
      >
      <div className="rt-track" ref={track}>
        {items.map(({ it, i: k, c }) => (
          <Reveal key={`${it.slug}-${k}`} delay={c === 1 ? (k - base.length) * 70 : 0} className="rt-card">
            <Link href={projectHref(it)} draggable={false}><div className="rt-card-img"><img src={warm ? (CARD_IMG[it.slug] ?? it.image) : undefined} alt="" loading="lazy" draggable={false} /></div>
              <h3>{it.title}</h3><span>{cityName(it.citySlug)}</span></Link>
          </Reveal>
        ))}
      </div>
      </div>
      <div className="rt-wrap"><div className="rt-progress"><i ref={bar} style={{ width: "22%", insetInlineStart: 0 }} /></div></div>
    </section>
  );
}
