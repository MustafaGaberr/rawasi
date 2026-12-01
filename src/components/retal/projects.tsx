"use client";
import { useRef, useState } from "react";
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
        <Reveal delay={160}><p className="rt-lead">نص مؤقت يصف المشاريع. تسهم مشاريعنا في إحداث تأثير تلمسه في المكان عبر مزيجها الفريد وتحقق عوائد استثمارية جيدة.</p></Reveal>
      </div>
    </section>
  );
}

/** Retal's "projects-section": horizontal rail of project cards. */
export function RtProjects({ projects, cities }: { projects: Project[]; cities: City[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const onScroll = () => {
    const el = ref.current; if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setP(max > 0 ? Math.min(1, Math.abs(el.scrollLeft) / max) : 0);
  };
  const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name ?? "";
  return (
    <section className="rt-projects">
      <div className="rt-rail" ref={ref} onScroll={onScroll}>
        {projects.map((it, k) => (
          <Reveal key={it.slug} delay={k * 70} className="rt-card">
            <Link href={projectHref(it)}><div className="rt-card-img"><img src={it.image} alt="" loading="lazy" /></div>
              <h3>{it.title}</h3><span>{cityName(it.citySlug)}</span></Link>
          </Reveal>
        ))}
      </div>
      <div className="rt-wrap"><div className="rt-progress"><i style={{ width: "22%", insetInlineStart: `${p * 78}%` }} /></div></div>
    </section>
  );
}
