"use client";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "./reveal";

function Count({ to, suffix = "+", format }: { to: number; suffix?: string; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      if (reduce) { setV(to); return; }
      const t0 = performance.now(); const D = 1600;
      const tick = (t: number) => { const p = Math.min(1, (t - t0) / D); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el); return () => io.disconnect();
  }, [to]);
  const txt = format ? format(v) : String(v);
  return <span ref={ref} className="rt-count"><bdi>{txt}</bdi> {suffix}</span>;
}

export function RtAbout() {
  return (
      <section id="about" className="rt-about rt-wrap">
        <Reveal><p className="rt-eyebrow">عن رواسي</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2">الجيل <em>القادم</em><br />من شركات التطوير العمراني</h2></Reveal>
        <Reveal delay={160}><p className="rt-lead">نص تعريفي مؤقت. تعمل الشركة في تطوير المجتمعات السكنية والتجارية ومتعددة الاستخدامات، وتبني مشاريعها على الموقع المميز والجودة والالتزام بالتسليم. سيُستبدل هذا النص بمحتوى الشركة المعتمد.</p></Reveal>
        <Reveal delay={240}><a className="rt-btn" href="#">حمّل الملف التعريفي</a></Reveal>
      </section>
  );
}

export function RtCounters() {
  return (
      <section className="rt-counters rt-wrap">
        <div className="rt-counters-grid">
          <div><Count to={6} /><p>مليون متر مربع<br />إجمالي مساحة التطوير</p></div>
          <div><Count to={709} /><p>قطعة أرض<br />في مخطط أجدال</p></div>
          <div><Count to={32} /><p>مليون ريال<br />إجمالي قيمة المشاريع</p></div>
          <div><Count to={5} /><p>إجمالي<br />عدد المشاريع</p></div>
        </div>
        <Reveal className="rt-counters-img"><img src="/images/ph6.jpg" alt="صورة مؤقتة لمبنى معماري" loading="lazy" /></Reveal>
      </section>
  );
}
