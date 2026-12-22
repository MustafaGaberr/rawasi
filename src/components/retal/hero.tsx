"use client";
import { useWarm } from "./use-warm";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import { ArrowUpLeft } from "lucide-react";
import Link from "next/link";

type Slide = { img: string; name: string; loc?: string; type?: string; count?: string; headline?: string[] };
const slides: Slide[] = [
  { img: "/images/hero.webp", name: "رواسي", headline: ["ثبات الجذور", "واتساع الرؤية"] },
  { img: "/images/ph8.jpg", name: "أجدال جدة", loc: "المملكة العربية السعودية – جدة", type: "مخطط متعدد الاستخدامات", },
  { img: "/images/logistics.jpg", name: "صناعية الشمال", loc: "المملكة العربية السعودية – الرياض", type: "مدينة صناعية" },
  { img: "/images/ph3.jpg", name: "بالم هيلز", loc: "المملكة العربية السعودية – القصيم", type: "مخطط سكني" },
];

/** Own white marks for the project logos (simple geometric shapes, 48x48). Replace with real logos later. */
const MARKS: Record<string, React.ReactNode> = {
  "أجدال": <path d="M8 40V22a16 16 0 0 1 32 0v18h-8V22a8 8 0 0 0-16 0v18z" />,
  "أبيان نورث": <><path d="M6 18 24 6l18 12v6L24 12 6 24z" /><path d="M6 32 24 20l18 12v6L24 26 6 38z" /></>,
  "بالم هيلز": <path d="M24 42V20M24 20C24 10 14 8 6 12c6 0 10 3 18 8zm0 0c0-10 10-12 18-8-6 0-10 3-18 8zM24 20C20 14 16 6 10 4c10-2 14 6 14 16zm0 0c4-6 8-14 14-16-10-2-14 6-14 16z" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />,
  "المنطقة الصناعية": <path d="M6 42V22l10 6v-6l10 6v-6l10 6V8h6v34z" />,
  "مشروع قادم ١": <><circle cx="24" cy="24" r="18" fill="none" stroke="#fff" strokeWidth="4" /><circle cx="24" cy="24" r="7" /></>,
  "مشروع قادم ٢": <path d="M24 4 44 24 24 44 4 24zm0 11-9 9 9 9 9-9z" fillRule="evenodd" />,
};
const sub = (t?: string) => t ?? "";

const DUR = 900;
type St = { cur: number; from: number | null; dir: 1 | -1; phase: 0 | 1 | 2 };

export function RtHero() {
  const N = slides.length;
  const [st, setSt] = useState<St>({ cur: 0, from: null, dir: 1, phase: 2 });
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const warm = useWarm();
  const busy = useRef(false);
  const i = st.cur;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Move to slide `to`; `dir` is the swipe direction (+1 content moves right, new slide enters from the left).
  const move = (to: number, dir: 1 | -1, fromDrag = false) => {
    if (busy.current) return; const t = ((to % N) + N) % N; if (t === i && !fromDrag) return;
    busy.current = true;
    if (fromDrag) setSt({ cur: t, from: i, dir, phase: 1 });
    else { setSt({ cur: t, from: i, dir, phase: 0 }); requestAnimationFrame(() => requestAnimationFrame(() => setSt((s) => ({ ...s, phase: 1 })))); }
    later(() => { setSt((s) => ({ ...s, from: null, phase: 2 })); busy.current = false; }, DUR + 60);
  };
  const goDot = (k: number) => { if (k !== i) move(k, k > i ? 1 : -1); };

  useEffect(() => {
    if (paused || focused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (!document.hidden) move(i + 1, 1); }, 5500);
    return () => clearInterval(t);
  });

  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ on: false, x: 0, s: 0, moved: false });
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [returning, setReturning] = useState(false);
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
  const prev = (i - 1 + N) % N, nxt = (i + 1) % N;
  // X position of each slide in % of the viewport (plus the drag offset in px while dragging).
  const place = (k: number): { x: number; vis: boolean; anim: boolean } => {
    if (st.phase === 0) { if (k === st.cur) return { x: -st.dir * 100, vis: true, anim: false }; if (k === st.from) return { x: 0, vis: true, anim: false }; return { x: 0, vis: false, anim: false }; }
    if (st.phase === 1) { if (k === st.cur) return { x: 0, vis: true, anim: true }; if (k === st.from) return { x: st.dir * 100, vis: true, anim: true }; return { x: 0, vis: false, anim: false }; }
    if (k === i) return { x: 0, vis: true, anim: returning };
    if (k === nxt) return { x: -100, vis: dx !== 0 || returning, anim: returning };
    if (k === prev) return { x: 100, vis: dx !== 0 || returning, anim: returning };
    return { x: 0, vis: false, anim: false };
  };
  return (
    <section className="rt-hero" data-rt-over="image" aria-roledescription="carousel" aria-label="مشاريع مختارة"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <div
        className={`rt-hero-slides ${dragging ? "is-drag" : ""}`}
        onPointerDown={(e) => { if (busy.current) return; if (e.pointerType === "mouse" && e.button !== 0) return; sd.current = { on: true, x: e.clientX, moved: false }; }}
        onPointerMove={(e) => { if (!sd.current.on) return; const d = e.clientX - sd.current.x; if (!sd.current.moved && Math.abs(d) > 6) { sd.current.moved = true; setReturning(false); setDragging(true); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } if (sd.current.moved) setDx(d); }}
        onPointerUp={() => { if (!sd.current.on) return; sd.current.on = false; setDragging(false); const d = dx; if (d > 70) { setDx(0); move(i + 1, 1, true); } else if (d < -70) { setDx(0); move(i - 1, -1, true); } else { setReturning(true); setDx(0); later(() => setReturning(false), DUR); } }}
        onPointerCancel={() => { sd.current.on = false; setDragging(false); setDx(0); }}
      >
        {slides.map((sl, k) => (
          <div key={sl.name} className="rt-hero-slide" aria-hidden={k !== i} inert={k !== i}
            style={(() => { const p = place(k); return { transform: `translate3d(calc(${p.x}% + ${p.x === 0 && k === i ? dx : p.vis ? dx : 0}px),0,0)`, visibility: p.vis ? "visible" : "hidden", transition: p.anim ? `transform ${DUR}ms cubic-bezier(.65,0,.25,1)` : "none" } as React.CSSProperties; })()}>
            <div className="rt-hero-bg" style={{ backgroundImage: k === 0 || k === i || warm ? `url(${sl.img})` : undefined }} />
            <div className="rt-hero-shade" />
            {sl.headline ? (
              <div className="rt-hero-copy">
                <p className="rt-hero-kicker">رواسي العقارية <span>·</span> منذ 2007</p>
                <h1 className="rt-hero-headline">{sl.headline.map((l) => <span key={l}>{l}</span>)}</h1>
                <p className="rt-hero-description">نطوّر مشاريع سكنية وتجارية وصناعية في جدة والرياض والقصيم.</p>
                <div className="rt-hero-actions">
                  <Link className="rt-hero-primary" href="/ar/projects">استكشف مشاريعنا <ArrowUpLeft size={18} aria-hidden="true" /></Link>
                  <Link className="rt-hero-secondary" href="/ar/about">اكتشف رواسي</Link>
                </div>
              </div>
            ) : (
              <div className="rt-hero-info rt-hero-project-copy">
                <div className="rt-hero-logo">
                  <svg viewBox="0 0 48 48" width="52" height="52" fill="#fff" aria-hidden="true">{MARKS[sl.name]}</svg>
                  <div><strong>{sl.name}</strong><small>{sub(sl.type)}</small></div>
                </div>
                <dl className={`rt-hero-facts${sl.count ? "" : " is-two"}`}>
                  <div><dt>الموقع</dt><dd>{sl.loc}</dd></div>
                  <div><dt>نوع العقار</dt><dd>{sl.type}</dd></div>
                  {sl.count ? <div><dt>عدد الوحدات</dt><dd>{sl.count}</dd></div> : null}
                </dl>
                <Link className="rt-hero-secondary" href="/ar/projects">عرض كل المجتمعات <ArrowUpLeft size={17} aria-hidden="true" /></Link>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="rt-hero-rail">
        <div className="rt-hero-dots" role="tablist">
          {slides.map((sl, k) => (
            <button key={sl.name} role="tab" aria-selected={k === i} aria-label={sl.name} className={k === i ? "is-on" : ""} onClick={() => goDot(k)} />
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
            <button key={n.name} className={k === i ? "is-on" : ""} onClick={() => goDot(k)} aria-label={n.name} aria-current={k === i}>
              <span style={{ backgroundImage: k === 0 || warm ? `url(${n.img})` : undefined }} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
