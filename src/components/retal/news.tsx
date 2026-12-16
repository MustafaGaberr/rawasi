"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Reveal } from "./reveal";
import type { Article } from "@/lib/articles";
import { useWarm } from "./use-warm";
import { railProgress, useInfiniteRail } from "./use-infinite-rail";

const FMT = new Intl.DateTimeFormat("ar-SA", { year: "numeric", month: "long", day: "numeric" });
/** Day, month and year as separate runs, so each number can be isolated from the RTL sentence. */
const dateParts = (d: string) => {
  const parts = FMT.formatToParts(new Date(d));
  const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? "";
  return { day: get("day"), month: get("month"), year: get("year") };
};

/** Blog carousel: native scroll-snap (smooth, touch-friendly) + drag with mouse + arrows + progress. */
export function RtNews({ articles }: { articles: Article[] }) {
  const warm = useWarm();
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const drag = useRef({ on: false, x: 0, s: 0, moved: false });

  const onScroll = useCallback(() => {
    const el = ref.current; if (!el) return;
    setP(railProgress(el, ".rt-news-card", articles.length));
  }, [articles.length]);
  useInfiniteRail(ref, ".rt-news-card", articles.length);
  useEffect(onScroll, [onScroll]);

  const go = (dir: 1 | -1) => {
    const el = ref.current; if (!el) return;
    const card = el.querySelector<HTMLElement>(".rt-news-card");
    const step = (card?.offsetWidth ?? 400) + 20;
    // RTL: scrollLeft is negative; "next" moves toward the left (more negative).
    el.scrollBy({ left: -dir * step, behavior: "smooth" });
  };

  return (
    <section className="rt-news">
      <div className="rt-wrap rt-news-head">
        <div>
          <Reveal><p className="rt-eyebrow">المزيد حول رواسي</p></Reveal>
          <Reveal delay={80}><h2 className="rt-h2">كن على اطلاع على <em>آخر المقالات</em></h2></Reveal>
        </div>
        <div className="rt-news-arrows">
          <button onClick={() => go(-1)} aria-label="السابق"><ArrowRight size={18} /></button>
          <button onClick={() => go(1)} aria-label="التالي"><ArrowLeft size={18} /></button>
        </div>
      </div>
      <div
        className="rt-news-rail" ref={ref} onScroll={onScroll}
        onPointerDown={(e) => { if (e.pointerType !== "mouse") return; const el = ref.current!; drag.current = { on: true, x: e.clientX, s: 0, moved: false }; el.classList.add("is-drag"); }}
        onPointerMove={(e) => { const d = drag.current; if (!d.on) return; const dx = e.clientX - d.x; d.x = e.clientX; d.s += dx; if (Math.abs(d.s) > 4) d.moved = true; ref.current!.scrollLeft -= dx; }}
        onPointerUp={() => { drag.current.on = false; ref.current?.classList.remove("is-drag"); }}
        onPointerLeave={() => { drag.current.on = false; ref.current?.classList.remove("is-drag"); }}
        onClickCapture={(e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}
      >
        {[0, 1, 2].flatMap((c) => articles.map((a) => (
          <article key={`${c}-${a.slug}`} aria-hidden={c !== 1} className="rt-news-card">
            <a href={`/ar/media/${a.slug}`} draggable={false}>
              <div className="rt-news-img"><img src={warm ? a.image : undefined} alt="" loading="lazy" draggable={false} /></div>
              <div className="rt-news-txt"><p className="rt-news-meta">
                {a.category} · <bdi dir="ltr">{dateParts(a.date).day}</bdi> {dateParts(a.date).month}{" "}
                <bdi dir="ltr">{dateParts(a.date).year}</bdi>
              </p><h3>{a.title}</h3></div>
            </a>
          </article>
        )))}
      </div>
      <div className="rt-wrap"><div className="rt-progress"><i style={{ width: "28%", insetInlineStart: `${p * 72}%` }} /></div>
        <div className="rt-center"><a className="rt-btn" href="/ar/media">تصفح المدونة</a></div></div>
    </section>
  );
}
