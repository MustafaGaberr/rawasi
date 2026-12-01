"use client";
import { useWarm } from "./use-warm";
import { useEffect, useRef, useState } from "react";

type Slide = { img: string; name: string; loc?: string; type?: string; count?: string; headline?: string[] };
const slides: Slide[] = [
  { img: "/images/ph5.jpg", name: "رواسي", headline: ["نؤسس اليوم", "لأجيال الغد"] },
  { img: "/images/ph1.jpg", name: "أجدال", loc: "المملكة العربية السعودية – جدة", type: "أراضي سكنية", count: "709" },
  { img: "/images/ph7.jpg", name: "أبيان نورث", loc: "المملكة العربية السعودية – الرياض", type: "فلل", count: "10" },
  { img: "/images/ph3.jpg", name: "بالم هيلز", loc: "المملكة العربية السعودية – جدة", type: "شقق", count: "6" },
  { img: "/images/ph2.jpg", name: "المنطقة الصناعية", loc: "المملكة العربية السعودية – الدمام", type: "صناعي", count: "4" },
  { img: "/images/ph4.jpg", name: "مشروع قادم ١", loc: "المملكة العربية السعودية – الخبر", type: "فلل", count: "12" },
  { img: "/images/ph8.jpg", name: "مشروع قادم ٢", loc: "المملكة العربية السعودية – الرياض", type: "أراضي سكنية", count: "20" },
];

export function RtHero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, [paused]);
  // Only the first slide loads up front. The rest wait until the globe has drawn (see use-warm).
  const warm = useWarm();
  const N = slides.length;
  const go = (k: number) => setI(((k % N) + N) % N);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ on: false, x: 0, s: 0, moved: false });
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const sd = useRef({ on: false, x: 0, moved: false });

  useEffect(() => {
    const el = track.current; if (!el || drag.current.on) return;
    const it = el.children[i] as HTMLElement | undefined; if (!it) return;
    el.scrollTo({ left: Math.min(it.offsetLeft, el.scrollWidth - el.clientWidth), behavior: "smooth" });
  }, [i]);

  const snap = () => {
    const el = track.current; if (!el) return;
    const kids = Array.from(el.children) as HTMLElement[];
    const nearest = kids.reduce((b, k) => (Math.abs(k.offsetLeft - el.scrollLeft) < Math.abs(b.offsetLeft - el.scrollLeft) ? k : b), kids[0]);
    el.classList.remove("is-drag");
    el.scrollTo({ left: nearest.offsetLeft, behavior: "smooth" });
  };
  return (
    <section className="rt-hero" data-rt-over="image" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel" aria-label="مشاريع مختارة">
      <div
        className={`rt-hero-slides ${dragging ? "is-drag" : ""}`}
        style={{ transform: `translate3d(calc(${i * 100}% + ${dx}px),0,0)` }}
        onPointerDown={(e) => { if (e.pointerType === "mouse" && e.button !== 0) return; sd.current = { on: true, x: e.clientX, moved: false }; }}
        onPointerMove={(e) => { if (!sd.current.on) return; const d = e.clientX - sd.current.x; if (!sd.current.moved && Math.abs(d) > 6) { sd.current.moved = true; setDragging(true); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } if (sd.current.moved) setDx(d); }}
        onPointerUp={() => { if (!sd.current.on) return; sd.current.on = false; setDragging(false); const d = dx; setDx(0); if (d > 70) go(i + 1); else if (d < -70) go(i - 1); }}
        onPointerCancel={() => { sd.current.on = false; setDragging(false); setDx(0); }}
      >
        {slides.map((sl, k) => (
          <div key={sl.name} className="rt-hero-slide" style={{ left: `${-k * 100}%` }} aria-hidden={k !== i}>
            <div className="rt-hero-bg" style={{ backgroundImage: k === 0 || warm ? `url(${sl.img})` : undefined }} />
            <div className="rt-hero-shade" />
            {sl.headline ? (
              <h1 className="rt-hero-headline">{sl.headline.map((l) => <span key={l}>{l}</span>)}</h1>
            ) : (
              <div className="rt-hero-info">
                <span className="rt-hero-brand-box">{sl.name}</span>
                <dl className="rt-hero-facts">
                  <div><dt>الموقع</dt><dd>{sl.loc}</dd></div>
                  <div><dt>نوع العقار</dt><dd>{sl.type}</dd></div>
                  <div><dt>عدد الوحدات</dt><dd>{sl.count}</dd></div>
                </dl>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="rt-hero-rail">
        <div className="rt-hero-dots" role="tablist">
          {slides.map((sl, k) => (
            <button key={sl.name} role="tab" aria-selected={k === i} aria-label={sl.name} className={k === i ? "is-on" : ""} onClick={() => go(k)} />
          ))}
        </div>
        <div
          className="rt-hero-thumbs" ref={track}
          onPointerDown={(e) => { if (e.pointerType !== "mouse") return; const el = track.current!; drag.current = { on: true, x: e.clientX, s: el.scrollLeft, moved: false }; el.classList.add("is-drag"); }}
          onPointerMove={(e) => { const d = drag.current; if (!d.on) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4 && !d.moved) { d.moved = true; track.current!.setPointerCapture(e.pointerId); } track.current!.scrollLeft = d.s - dx; }}
          onPointerUp={() => { if (!drag.current.on) return; drag.current.on = false; snap(); }}
          onPointerCancel={() => { drag.current.on = false; snap(); }}
          onClickCapture={(e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}
        >
          {slides.map((n, k) => (
            <button key={n.name} className={k === i ? "is-on" : ""} onClick={() => go(k)} aria-label={n.name} aria-current={k === i}>
              <span style={{ backgroundImage: k === 0 || warm ? `url(${n.img})` : undefined }} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
