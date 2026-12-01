"use client";
import { useRef, useState } from "react";
import { Reveal } from "./reveal";

const items = [
  { n: "أجدال", c: "جدة", img: "/images/ph1.jpg" },
  { n: "أبيان نورث", c: "الرياض", img: "/images/ph7.jpg" },
  { n: "بالم هيلز", c: "جدة", img: "/images/ph3.jpg" },
  { n: "المنطقة الصناعية", c: "الدمام", img: "/images/ph5.jpg" },
  { n: "رواسي لوجستيكس", c: "الرياض", img: "/images/ph6.jpg" },
  { n: "مشروع قادم", c: "الخبر", img: "/images/ph8.jpg" },
  { n: "مشروع قادم", c: "الرياض", img: "/images/ph4.jpg" },
];

export function RtProjects() {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const onScroll = () => {
    const el = ref.current; if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setP(max > 0 ? Math.min(1, Math.abs(el.scrollLeft) / max) : 0);
  };
  return (
    <section className="rt-projects">
      <div className="rt-wrap">
        <Reveal><p className="rt-eyebrow">المجتمعات الجديدة</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2">مشاريع تتميز بالنوعية<br />والعصرية والجودة</h2></Reveal>
        <Reveal delay={160}><p className="rt-lead">نص مؤقت يصف المشاريع. تسهم مشاريعنا في إحداث تأثير تلمسه في المكان عبر مزيجها الفريد وتحقق عوائد استثمارية جيدة.</p></Reveal>
      </div>
      <div className="rt-rail" ref={ref} onScroll={onScroll}>
        {items.map((it, k) => (
          <Reveal key={k} delay={k * 70} className="rt-card">
            <a href="#"><div className="rt-card-img"><img src={it.img} alt="" loading="lazy" /></div>
              <h3>{it.n}</h3><span>{it.c}</span></a>
          </Reveal>
        ))}
      </div>
      <div className="rt-wrap"><div className="rt-progress"><i style={{ width: "22%", insetInlineStart: `${p * 78}%` }} /></div></div>
    </section>
  );
}
