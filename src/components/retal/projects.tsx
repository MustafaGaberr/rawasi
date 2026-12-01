"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Reveal } from "./reveal";
import { useWarm } from "./use-warm";
import { railProgress, useInfiniteRail } from "./use-infinite-rail";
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
  const warm = useWarm();
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  // Mock data is short; repeat it so the rail always overflows and can auto-advance.
  const base = projects.length ? Array.from({ length: Math.max(projects.length, 10) }, (_, i) => projects[i % projects.length]) : [];
  const items = [0, 1, 2].flatMap((c) => base.map((it, i) => ({ it, i: c * base.length + i, c })));
  useInfiniteRail(ref, ".rt-card", base.length);
  const onScroll = () => {
    const el = ref.current; if (!el) return;
    setP(railProgress(el, ".rt-card", base.length));
  };
  const drag = useRef({ on: false, x: 0, s: 0, moved: false });
  const paused = useRef(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      const el = ref.current; if (!el || paused.current || drag.current.on || document.hidden) return;
      const card = el.querySelector<HTMLElement>(".rt-card");
      const step = (card?.offsetWidth ?? 229) + 20;
      // RTL: advancing moves toward more negative scrollLeft. The rail is infinite, so there is no end to wrap from.
      el.scrollBy({ left: -step, behavior: "smooth" });
    }, 3000);
    return () => clearInterval(t);
  }, []);
  const stop = useCallback(() => { drag.current.on = false; ref.current?.classList.remove("is-drag"); }, []);
  const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name ?? "";
  return (
    <section className="rt-projects">
      <div
        className="rt-rail" ref={ref} onScroll={onScroll}
        onMouseEnter={() => (paused.current = true)}
        onPointerDown={(e) => { if (e.pointerType !== "mouse") return; const el = ref.current!; drag.current = { on: true, x: e.clientX, s: 0, moved: false }; el.classList.add("is-drag"); }}
        onPointerMove={(e) => { const d = drag.current; if (!d.on) return; const dx = e.clientX - d.x; d.x = e.clientX; d.s += dx; if (Math.abs(d.s) > 4) d.moved = true; ref.current!.scrollLeft += dx; }}
        onPointerUp={stop}
        onMouseLeave={() => { paused.current = false; stop(); }}
        onTouchStart={() => (paused.current = true)}
        onTouchEnd={() => setTimeout(() => (paused.current = false), 2500)}
        onClickCapture={(e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}
      >
        {items.map(({ it, i: k, c }) => (
          <Reveal key={`${it.slug}-${k}`} delay={c === 1 ? (k - base.length) * 70 : 0} className="rt-card">
            <Link href={projectHref(it)} draggable={false}><div className="rt-card-img"><img src={warm ? it.image : undefined} alt="" loading="lazy" draggable={false} /></div>
              <h3>{it.title}</h3><span>{cityName(it.citySlug)}</span></Link>
          </Reveal>
        ))}
      </div>
      <div className="rt-wrap"><div className="rt-progress"><i style={{ width: "22%", insetInlineStart: `${p * 78}%` }} /></div></div>
    </section>
  );
}
