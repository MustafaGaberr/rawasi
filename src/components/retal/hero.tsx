"use client";
import { useEffect, useState } from "react";

const slides = [
  { img: "/images/ph1.jpg", name: "أجدال", loc: "المملكة العربية السعودية – جدة", type: "أراضي سكنية", count: "709" },
  { img: "/images/ph7.jpg", name: "أبيان نورث", loc: "المملكة العربية السعودية – الرياض", type: "فلل", count: "10" },
  { img: "/images/ph3.jpg", name: "بالم هيلز", loc: "المملكة العربية السعودية – جدة", type: "شقق", count: "6" },
  { img: "/images/ph2.jpg", name: "المنطقة الصناعية", loc: "المملكة العربية السعودية – الدمام", type: "صناعي", count: "4" },
];

export function RtHero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, [paused]);
  const s = slides[i];
  const next = [1, 2, 3].map((k) => slides[(i + k) % slides.length]);
  return (
    <section className="rt-hero" data-rt-over="image" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel" aria-label="مشاريع مختارة">
      {slides.map((sl, k) => (
        <div key={sl.name} className={`rt-hero-bg ${k === i ? "is-on" : ""}`} style={{ backgroundImage: `url(${sl.img})` }} aria-hidden={k !== i} />
      ))}
      <div className="rt-hero-shade" />
      <div className="rt-hero-info" key={s.name}>
        <div className="rt-hero-brand">
          <span className="rt-hero-brand-box">{s.name}</span>
        </div>
        <dl className="rt-hero-facts">
          <div><dt>الموقع</dt><dd>{s.loc}</dd></div>
          <div><dt>نوع العقار</dt><dd>{s.type}</dd></div>
          <div><dt>عدد الوحدات</dt><dd>{s.count}</dd></div>
        </dl>
      </div>
      <div className="rt-hero-rail">
        <div className="rt-hero-dots" role="tablist">
          {slides.map((sl, k) => (
            <button key={sl.name} role="tab" aria-selected={k === i} aria-label={sl.name} className={k === i ? "is-on" : ""} onClick={() => setI(k)} />
          ))}
        </div>
        <div className="rt-hero-thumbs">
          {next.map((n) => (
            <button key={n.name} onClick={() => setI(slides.indexOf(n))} style={{ backgroundImage: `url(${n.img})` }} aria-label={n.name} />
          ))}
        </div>
      </div>
    </section>
  );
}
