"use client";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, Plus, Minus, Maximize2, Link2, X, Info } from "lucide-react";
import type { PlotRecord, PlotStatus, ViewBox } from "@/lib/data/types";
import Link from "next/link";
import { Reveal } from "./reveal";

type Status = PlotStatus;
const STATUS_LABEL: Record<Status, string> = { available: "متاح", reserved: "محجوز", sold: "مباع", unknown: "غير محدد" };
// Availability (available / reserved / sold) is hidden. The statuses in plots-data.ts come from a Sept 2026
// snapshot of a separate prototype (ajdal-map-mvp), with no Rawasi approval or inventory file behind them.
// Turn this on only when Rawasi supplies and approves the real statuses.
const SHOW_STATUS = false;
const TYPE_LABEL: Record<string, string> = { residential: "سكني", commercial: "تجاري" };

type Plot = PlotRecord;
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const norm = (s: string) => s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d))).replace(/\D/g, "");

const PlotShape = memo(function PlotShape({ p, dim, selected }: { p: Plot; dim: boolean; selected: boolean }) {
  return <polygon data-plot={p.n} points={p.pts} className={`aj-plot ${SHOW_STATUS ? "aj-" + p.status : "aj-plain"}${dim ? " is-dim" : ""}${selected ? " is-sel" : ""}`} />;
});

// whatsapp stays in the props for later; the temporary placeholder number is not linked anywhere.
export function PlotMap({ plots, viewBox, projectName }: { plots: PlotRecord[]; viewBox: ViewBox; whatsapp?: string; projectName: string }) {
  const ALL = plots;
  const BY_N = useMemo(() => new Map(ALL.map((p) => [p.n, p])), [ALL]);
  const FULL = useMemo(() => ({ x: 0, y: 0, w: viewBox.w, h: viewBox.h }), [viewBox]);
  const [status, setStatus] = useState<Status | "all">("all");
  const [type, setType] = useState<"all" | "residential" | "commercial">("all");
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState<number | null>(null);
  const [hover, setHover] = useState<{ n: number; x: number; y: number } | null>(null);
  const [vb, setVb] = useState(FULL);
  const [animate, setAnimate] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; vb: typeof FULL; moved: boolean } | null>(null);

  const counts = useMemo(() => {
    const c = { all: ALL.length, available: 0, reserved: 0, sold: 0, unknown: 0 } as Record<string, number>;
    ALL.forEach((p) => { c[p.status]++; });
    return c;
  }, []);

  const q = norm(query);
  const matches = useCallback((p: Plot) =>
    (status === "all" || p.status === status) && (type === "all" || p.type === type) && (!q || String(p.n).includes(q)), [status, type, q]);
  const visibleCount = useMemo(() => ALL.filter(matches).length, [matches]);

  const zoomTo = useCallback((p: Plot) => {
    const w = 330, h = w * (viewBox.h / viewBox.w);
    setAnimate(true); setVb({ x: p.cx - w / 2, y: p.cy - h / 2, w, h });
  }, []);
  const select = useCallback((n: number | null, zoom = false) => {
    setSel(n); setHover(null);
    const url = new URL(window.location.href);
    if (n) url.searchParams.set("plot", String(n)); else url.searchParams.delete("plot");
    window.history.replaceState(null, "", url);
    if (n && zoom) { const p = BY_N.get(n); if (p) zoomTo(p); }
  }, [zoomTo]);

  // Deep link: ?plot=512
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("plot"));
    if (n && BY_N.has(n)) { setSel(n); zoomTo(BY_N.get(n)!); setTimeout(() => wrap.current?.scrollIntoView({ block: "center" }), 100); }
  }, [zoomTo, BY_N]);

  const zoomBy = (f: number) => setVb((v) => {
    const w = Math.min(viewBox.w, Math.max(160, v.w * f)); const h = w * (viewBox.h / viewBox.w);
    setAnimate(true);
    return { x: Math.max(0, Math.min(viewBox.w - w, v.x + (v.w - w) / 2)), y: Math.max(0, Math.min(viewBox.h - h, v.y + (v.h - h) / 2)), w, h };
  });

  // Ctrl/Cmd + wheel zoom (plain wheel keeps scrolling the page).
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const onWheel = (e: WheelEvent) => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.15 : 0.87); };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; w: number; cx: number; cy: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), w: vb.w, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
      drag.current = null;
      setAnimate(false);
      return;
    }
    // Capture only the mouse: capturing a touch pointer stops the browser scrolling the page.
    if (e.pointerType === "mouse") { try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {} }
    drag.current = { x: e.clientX, y: e.clientY, vb, moved: false };
    setAnimate(false);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const el = wrap.current;
    // Two-finger pinch: zoom around the centre of the gesture.
    if (pinch.current && pointers.current.size === 2 && el) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist > 0) {
        const ratio = pinch.current.dist / dist;
        const w = Math.min(viewBox.w, Math.max(160, pinch.current.w * ratio));
        const h = w * (viewBox.h / viewBox.w);
        const r = el.getBoundingClientRect();
        const px = ((pinch.current.cx - r.left) / r.width) * pinch.current.w;
        const py = ((pinch.current.cy - r.top) / r.height) * (pinch.current.w * (viewBox.h / viewBox.w));
        const cxv = vb.x + px, cyv = vb.y + py;
        setVb({
          x: Math.max(0, Math.min(viewBox.w - w, cxv - (px / pinch.current.w) * w)),
          y: Math.max(0, Math.min(viewBox.h - h, cyv - (py / (pinch.current.w * (viewBox.h / viewBox.w))) * h)),
          w,
          h,
        });
      }
      return;
    }
    const d = drag.current;
    if (d && el) {
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      // On touch, a mostly vertical swipe belongs to the page, not the map.
      if (e.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
      if (Math.abs(dx) + Math.abs(dy) > 5) d.moved = true;
      if (d.moved) {
        const r = el.getBoundingClientRect(); const k = d.vb.w / r.width;
        setHover(null);
        setVb({ ...d.vb, x: Math.max(0, Math.min(viewBox.w - d.vb.w, d.vb.x - dx * k)), y: Math.max(0, Math.min(viewBox.h - d.vb.h, d.vb.y - dy * k)) });
        return;
      }
    }
    const t = (e.target as Element).closest?.("[data-plot]");
    if (t && el) { const r = el.getBoundingClientRect(); setHover({ n: Number(t.getAttribute("data-plot")), x: e.clientX - r.left, y: e.clientY - r.top }); } else setHover(null);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pinch.current) return;
    const d = drag.current; drag.current = null;
    if (d && !d.moved) { const t = (e.target as Element).closest?.("[data-plot]"); select(t ? Number(t.getAttribute("data-plot")) : null); }
  };

  const onSearch = (v: string) => {
    setQuery(v);
    const n = Number(norm(v));
    if (n && BY_N.has(n)) select(n, true);
  };

  const cur = sel ? BY_N.get(sel) : null;
  const hp = hover ? BY_N.get(hover.n) : null;
  const share = () => { navigator.clipboard?.writeText(window.location.href); };

  return (
    <section className="aj" id="plot-map">
      <div className="rt-wrap">
        <Reveal><p className="rt-eyebrow">المخطط التفاعلي</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2">استعرض مخطط <em>{projectName}</em> تفاعليًا</h2></Reveal>
        <Reveal delay={140}><p className="rt-lead">{ALL.length} قطعة على المخطط التوضيحي. ابحث برقم القطعة، صفِّ بحسب نوع الاستخدام، وانقر على أي قطعة لتظهر بياناتها.</p></Reveal>

        <Reveal delay={180}><p className="aj-demo"><Info size={15} /><span>عرض تجريبي: المخطط والمساحات وأرقام البلوكات بيانات توضيحية غير معتمدة من رواسي، ولا تمثل توفّر قطع للبيع.</span></p></Reveal>

        <div className="aj-bar">
          <label className="aj-search"><Search size={16} />
            <input inputMode="numeric" value={query} onChange={(e) => onSearch(e.target.value)} placeholder="ابحث برقم القطعة" aria-label="ابحث برقم القطعة" />
            {query && <button onClick={() => setQuery("")} aria-label="مسح"><X size={14} /></button>}
          </label>
          {SHOW_STATUS && <div className="aj-chips" role="group" aria-label="تصفية بحسب الحالة">
            {(["all", "available", "reserved", "sold"] as const).map((s) => (
              <button key={s} className={`aj-chip ${status === s ? "is-on" : ""} ${s !== "all" ? "aj-chip--" + s : ""}`} onClick={() => setStatus(s)}>
                {s !== "all" && <i />}{s === "all" ? "الكل" : STATUS_LABEL[s]} <b>{counts[s]}</b>
              </button>
            ))}
          </div>}
          <div className="aj-chips" role="group" aria-label="نوع الاستخدام">
            {(["all", "residential", "commercial"] as const).map((t) => (
              <button key={t} className={`aj-chip ${type === t ? "is-on" : ""}`} onClick={() => setType(t)}>{t === "all" ? "كل الاستخدامات" : TYPE_LABEL[t]}</button>
            ))}
          </div>
        </div>

        <div className="aj-stage">
          <div className="aj-canvas" ref={wrap} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onPointerLeave={() => { if (pinch.current) return; setHover(null); drag.current = null; }}>
            <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className={animate ? "is-anim" : ""} role="group" aria-label={`مخطط ${projectName}`} preserveAspectRatio="xMidYMid meet">
              <g>
                {ALL.map((p) => <PlotShape key={p.n} p={p} dim={!matches(p)} selected={sel === p.n} />)}
              </g>
              {cur && <text x={cur.cx} y={cur.cy} className="aj-label" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: Math.max(6, vb.w / 55) }}>{cur.n}</text>}
            </svg>
            <div className="aj-zoom">
              <button onClick={() => zoomBy(0.7)} aria-label="تكبير"><Plus size={16} /></button>
              <button onClick={() => zoomBy(1.4)} aria-label="تصغير"><Minus size={16} /></button>
              <button onClick={() => { setAnimate(true); setVb(FULL); }} aria-label="إعادة الضبط"><Maximize2 size={15} /></button>
            </div>
            <div className="aj-count">{visibleCount} قطعة ظاهرة</div>
            {hp && hover && (
              <div className="aj-tip" style={{ insetInlineStart: undefined, left: Math.min(hover.x + 14, (wrap.current?.clientWidth ?? 600) - 170), top: hover.y + 14 }}>
                <strong>قطعة {hp.n}</strong>
                <span>{hp.area} م² · {TYPE_LABEL[hp.type]}</span>
                {SHOW_STATUS && <span className={`aj-st aj-st--${hp.status}`}>{STATUS_LABEL[hp.status]}</span>}
              </div>
            )}
          </div>

          <aside className={`aj-panel ${cur ? "is-open" : ""}`} aria-live="polite">
            {cur ? (
              <>
                <button className="aj-panel-x" onClick={() => select(null)} aria-label="إغلاق"><X size={16} /></button>
                <p className="aj-panel-k">بيانات القطعة</p>
                <h3>قطعة رقم {cur.n}</h3>
                {SHOW_STATUS && <span className={`aj-st aj-st--${cur.status}`}>{STATUS_LABEL[cur.status]}</span>}
                <dl>
                  <div><dt>رقم البلوك</dt><dd>{cur.block}</dd></div>
                  <div><dt>الاستخدام</dt><dd>{TYPE_LABEL[cur.type]}</dd></div>
                  <div><dt>المساحة</dt><dd>{cur.area} م²</dd></div>
                  
                </dl>
                <p className="aj-demo aj-demo--panel"><Info size={14} /><span>المساحة ورقم البلوك بيانات توضيحية غير معتمدة من رواسي.</span></p>
                <button className="aj-share" onClick={share}><Link2 size={15} />انسخ رابط القطعة</button>
              </>
            ) : (
              <>
                <p className="aj-panel-k">كيف أستخدم المخطط؟</p>
                <ul className="aj-help"><li>انقر على قطعة لعرض بياناتها</li><li>اسحب المخطط للتنقل، وزر + للتكبير</li><li>ابحث برقم القطعة للوصول إليها فوراً</li></ul>
                <div className="aj-cta">
                  <p className="aj-panel-k">محتاج تعرف أكتر عن المشروع؟</p>
                  <Link className="aj-cta-btn" href="/ar/contact">تواصل مع فريق المبيعات</Link>
                </div>
                {SHOW_STATUS && <div className="aj-legend">
                  {(["available", "reserved", "sold"] as const).map((s) => <span key={s}><i className={`aj-dot aj-dot--${s}`} />{STATUS_LABEL[s]}</span>)}
                </div>}
              </>
            )}
          </aside>
        </div>
        <p className="aj-note">المخطط وبيانات القطع للعرض التوضيحي في هذا النموذج. حالات التوفر (متاح، محجوز، مباع) غير معروضة حتى تعتمدها رواسي.</p>
      </div>
    </section>
  );
}
