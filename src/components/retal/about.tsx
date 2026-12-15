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
        <Reveal><p className="rt-eyebrow">قصتنا</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2">رواسي <em>العقارية</em><br />تأسست في عام 2007</h2></Reveal>
        <Reveal delay={160}><p className="rt-lead">على مدى السنوات العشر الماضية، بدأنا مثل جميع الشركات في هذا الزراعة المباركة وهي رواسي العقارية، التي تجلب الآن ثمارها من خلال العديد من المشاريع التطويرية والتسويقية والاستثمارية والسكنية والتجارية والصناعية. تمكنت الشركة من تنويع المنتجات مع تنفيذ خطط متوازنة لتطوير الهيكل التنظيمي والإداري لضمان فعالية الخدمات المقدمة وتأهيل واستيعاب عدد من الشباب الطموحين السعوديين الذين أصبحوا جزءًا من العاملين في الشركة وأثبتوا مهاراتهم العالية في العمل. ونحن نسعى لتقديم مستوى عالٍ في المنتجات والخدمات الممتازة التي تتوافق مع رؤية المملكة 2030.</p></Reveal>
        <Reveal delay={240}><a className="rt-btn" href="https://rawasi-sa.com/ar/about" target="_blank" rel="noopener noreferrer">من نحن</a></Reveal>
      </section>
  );
}

export function RtCounters() {
  return (
      <section className="rt-counters rt-wrap">
        <Reveal><p className="rt-eyebrow">عن رواسي</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2">شركة سعودية في <em>التطوير والاستثمار العقاري</em></h2></Reveal>
        <Reveal delay={140}><p className="rt-lead">من الرياض ومنذ 2007 نعمل في تطوير وتسويق وإدارة الأصول العقارية، بمشاريع سكنية وصناعية ومتعددة الاستخدامات في جدة والرياض والقصيم.</p></Reveal>
        <div className="rt-counters-in">
          <div className="rt-counters-grid">
            <div><span className="rt-count"><bdi>1.5</bdi> مليون</span><p>متر مربع مساحات مطورة</p></div>
            <div><Count to={3} suffix="" /><p>مشاريع في جدة والرياض والقصيم</p></div>
            <div><Count to={10} suffix="" /><p>خدمات عقارية</p></div>
            <div><Count to={2007} suffix="" /><p>سنة التأسيس</p></div>
          </div>
          <Reveal className="rt-counters-img"><img src="/images/ph1.jpg" alt="فيلا سكنية من مشاريع رواسي" loading="lazy" /></Reveal>
        </div>
      </section>
  );
}
