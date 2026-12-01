"use client";
import { useEffect, useState } from "react";
import { Phone, Search, MessageCircle, ChevronDown } from "lucide-react";

const links = [
  { t: "الرئيسية", active: true },
  { t: "مجتمعاتنا", more: true },
  { t: "عن رواسي" },
  { t: "اتصل بنا" },
  { t: "انضم لنا" },
  { t: "المستثمرون", more: true },
  { t: "الاستدامة", more: true },
  { t: "بوابة الموردين" },
];

export function RtHeader() {
  const [solid, setSolid] = useState(false);
  const [over, setOver] = useState(true); // every page starts with a full-bleed photo hero, so render white first (no navy flash before hydration)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    // Over a full-bleed photo section the header text turns white.
    const imgs = document.querySelectorAll<HTMLElement>("[data-rt-over='image']");
    const io = new IntersectionObserver(() => {
      const hit = Array.from(imgs).some((el) => { const r = el.getBoundingClientRect(); return r.top <= 40 && r.bottom > 60; });
      setOver(hit);
    }, { threshold: [0, 0.01, 0.1, 0.5, 0.9, 1], rootMargin: "-40px 0px -92% 0px" });
    imgs.forEach((d) => io.observe(d));
    const onS = () => setOver(Array.from(imgs).some((el) => { const r = el.getBoundingClientRect(); return r.top <= 40 && r.bottom > 60; }));
    window.addEventListener("scroll", onS, { passive: true }); onS();
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("scroll", onS); io.disconnect(); };
  }, []);
  return (
    <header className={`rt-header ${solid ? "is-solid" : ""} ${over ? "is-over" : ""}`}>
      <div className="rt-header-in">
        <a className="rt-logo" href="#main" aria-label="رواسي العقارية">
          <span className="rt-logo-mark">رواسي</span>
          <span className="rt-logo-en">RAWASI</span>
        </a>
        <nav className="rt-nav" aria-label="القائمة الرئيسية">
          {links.map((l) => (
            <a key={l.t} href="#" className={l.active ? "is-active" : ""}>
              {l.t}{l.more && <ChevronDown size={14} />}
            </a>
          ))}
        </nav>
        <div className="rt-tools">
          <a href="#" aria-label="اتصال"><Phone size={17} /></a>
          <a href="#" aria-label="واتساب"><MessageCircle size={17} /></a>
          <a href="#" aria-label="بحث"><Search size={17} /></a>
          <a href="#" className="rt-lang">EN</a>
        </div>
      </div>
    </header>
  );
}
