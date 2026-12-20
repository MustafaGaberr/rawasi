"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HomeLink } from "./home-link";
import { Phone, MessageCircle, ChevronDown, Menu, X } from "lucide-react";
import { projectHref, type City, type Project } from "@/lib/projects";

type Item = { href: string; t: string };
type Group = { title?: string; items: Item[] };
type Nav = { t: string; href: string; active?: boolean; groups?: Group[] };

// Placeholder menu content (mock). Replace with CMS data later.
const INVESTORS: Group[] = [{ items: [
  { t: "نظرة عامة للمستثمرين", href: "#investors" }, { t: "التقارير والإفصاحات", href: "#reports" },
  { t: "الحوكمة", href: "#governance" }, { t: "تواصل مع علاقات المستثمرين", href: "#ir-contact" },
] }];
const SUSTAIN: Group[] = [{ items: [
  { t: "رؤيتنا للاستدامة", href: "#sustainability" }, { t: "المسؤولية المجتمعية", href: "#csr" },
  { t: "البيئة والطاقة", href: "#environment" }, { t: "تقرير الاستدامة", href: "#sustainability-report" },
] }];

export function RtHeader({ cities = [], projects = [] }: { cities?: City[]; projects?: Project[] }) {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const [over, setOver] = useState(true); // every page starts with a full-bleed photo hero, so render white first
  const [open, setOpen] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement>(null);

  const communities: Group[] = [
    ...cities.map((c) => ({ title: c.name, items: projects.filter((p) => p.citySlug === c.slug).map((p) => ({ t: p.title, href: projectHref(p) })) })).filter((g) => g.items.length),
    { items: [{ t: "كل المجتمعات على الخريطة", href: "/ar/projects" }] },
  ];
  const nav: Nav[] = [
    { t: "الرئيسية", href: "/ar", active: true },
    { t: "مجتمعاتنا", href: "/ar/projects", groups: communities },
    { t: "خدماتنا", href: "/ar/services" },
    { t: "شركاؤنا", href: "/ar/partners" },
    { t: "المركز الإعلامي", href: "/ar/media" },
    { t: "عن رواسي", href: "/ar/about" },
    { t: "اتصل بنا", href: "/ar/contact" },
  ];

  const hold = (t: string) => { if (timer.current) clearTimeout(timer.current); setOpen(t); };
  const release = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(null), 160); };
  const close = useCallback(() => setOpen(null), []);
  const closeMenu = () => { setMenu(false); setAcc(null); };
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [menu]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY, d = y - lastY.current; setSolid(y > 80);
      if (y < 160) setHidden(false); else if (d > 4) setHidden(true); else if (d < -2) setHidden(false);
      // The world map is full-screen: hide the header while it overlaps the header zone. Scrolling up inside the map
      // brings it back, except near the map's bottom edge where it would sit on top of the city tabs and attribution.
      const g = document.querySelector(".gl");
      if (g) { const r = g.getBoundingClientRect(); if (r.top < 74 && r.bottom > 0 && (d > 4 || r.bottom <= 170)) setHidden(true); }
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const imgs = document.querySelectorAll<HTMLElement>("[data-rt-over='image']");
    const onS = () => setOver(Array.from(imgs).some((el) => { const r = el.getBoundingClientRect(); return r.top <= 40 && r.bottom > 60; }));
    window.addEventListener("scroll", onS, { passive: true }); onS();
    const onDoc = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) close(); };
    document.addEventListener("pointerdown", onDoc);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { close(); setMenu(false); } };
    document.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("scroll", onS); document.removeEventListener("pointerdown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [close]);

  return (
    <header className={`rt-header ${hidden && !menu && !open ? "is-hidden" : ""} ${solid ? "is-solid" : ""} ${over ? "is-over" : ""} ${open ? "has-open" : ""} ${menu ? "menu-open" : ""}`}>
      <div className="rt-header-in">
        <HomeLink className="rt-logo" aria-label="رواسي العقارية" onClick={closeMenu}>
          <img className="rt-logo-w" src="/images/rawasi-logo-white.png" alt="" width={666} height={516} />
          <img className="rt-logo-c" src="/images/rawasi-logo-color.png" alt="رواسي العقارية" width={666} height={516} />
        </HomeLink>
        <nav className="rt-nav" aria-label="القائمة الرئيسية" ref={navRef}
          onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
          {nav.filter((l) => l.href !== "/ar/contact").map((l) => l.groups ? (
            <div key={l.t} className={`rt-dd ${open === l.t ? "is-open" : ""}`} onMouseEnter={() => hold(l.t)} onMouseLeave={release}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) close(); }}>
              <a href={l.href} className="rt-dd-btn" aria-haspopup="true" aria-expanded={open === l.t}
                onClick={(e) => { if (open !== l.t) { e.preventDefault(); hold(l.t); } else close(); }}
                onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); hold(l.t); const el = e.currentTarget; setTimeout(() => (el.nextElementSibling?.querySelector("a") as HTMLElement | null)?.focus(), 60); } }}>
                {l.t}<ChevronDown size={14} className="rt-chev" />
              </a>
              <div className="rt-dd-panel" role="menu" aria-label={l.t}>
                {l.groups.map((g, i) => (
                  <div key={i} className="rt-dd-group">
                    {g.title && <p className="rt-dd-title">{g.title}</p>}
                    {g.items.map((it) => (
                      <Link key={it.href + it.t} href={it.href} role="menuitem" onClick={close}>{it.t}</Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <Link key={l.t} href={l.href} className={l.active ? "is-active" : ""}>{l.t}</Link>
          ))}
        </nav>
        <Link className="rt-header-cta" href="/ar/contact" onClick={closeMenu}>تواصل معنا</Link>
        <div className="rt-tools">
          <a href="tel:+966112386090" aria-label="اتصال"><Phone size={17} /></a>
          <a href="https://api.whatsapp.com/send?phone=966112386090" target="_blank" rel="noopener noreferrer" aria-label="واتساب"><MessageCircle size={17} /></a>
          <button className="rt-burger" aria-label={menu ? "إغلاق القائمة" : "فتح القائمة"} aria-expanded={menu} aria-controls="rt-mobile-menu" onClick={() => setMenu((v) => !v)}>
            {menu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      <div id="rt-mobile-menu" className={`rt-mm ${menu ? "is-open" : ""}`} aria-hidden={!menu}>
        <nav aria-label="القائمة">
          {nav.map((l) => l.groups ? (
            <div key={l.t} className={`rt-mm-acc ${acc === l.t ? "is-open" : ""}`}>
              <button aria-expanded={acc === l.t} onClick={() => setAcc(acc === l.t ? null : l.t)} tabIndex={menu ? 0 : -1}>{l.t}<ChevronDown size={18} /></button>
              <div className="rt-mm-sub">
                {l.groups.map((g, i) => (
                  <div key={i}>
                    {g.title && <p className="rt-dd-title">{g.title}</p>}
                    {g.items.map((it) => <Link key={it.href + it.t} href={it.href} onClick={closeMenu} tabIndex={menu && acc === l.t ? 0 : -1}>{it.t}</Link>)}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <Link key={l.t} href={l.href} className="rt-mm-link" onClick={closeMenu} tabIndex={menu ? 0 : -1}>{l.t}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
