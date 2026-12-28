"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpLeft, ChevronDown, Menu, Phone, X } from "lucide-react";
import { SITE } from "@/lib/data/rawasi";
import { projectHref, type City, type Project } from "@/lib/projects";

const links = [
  ["/ar", "الرئيسية"],
  ["/ar/about", "عن رواسي"],
  ["/ar/projects", "مشاريعنا"],
  ["/ar/services", "خدماتنا"],
  ["/ar/partners", "شركاؤنا"],
  ["/ar/media", "المركز الإعلامي"],
];

export function RtHeader({ projects = [], cities = [] }: { projects?: Project[]; cities?: City[] }) {
  const path = usePathname();
  const [raised, setRaised] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastY = useRef(0);
  const panel = useRef<HTMLDialogElement>(null);
  const dropdown = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const photo = path === "/" || path === "/ar" || path.startsWith("/ar/projects/");
  const lightLogo = photo || raised;
  const current = (href: string) => path === href || (href !== "/ar" && path.startsWith(href + "/"));
  function close() {
    setExpanded(false);
    setMenuOpen(false);
    panel.current?.close();
  }
  useEffect(() => {
    lastY.current = Math.max(0, window.scrollY);
    const raf = window.requestAnimationFrame(() => {
      const startY = Math.max(0, window.scrollY);
      lastY.current = startY;
      setRaised(startY > 80);
      setHidden(false);
    });
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const d = y - lastY.current;
      setRaised(y > 80);
      if (y <= 80) {
        setHidden(false);
        lastY.current = y;
      } else if (d > 6) {
        setHidden(true);
        lastY.current = y;
      } else if (d < -4) {
        setHidden(false);
        lastY.current = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [path]);
  useEffect(() => {
    const outside = (e: Event) => {
      if (!dropdown.current?.contains(e.target as Node)) setExpanded(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && expanded) {
        setExpanded(false);
        button.current?.focus();
      }
    };
    const resize = () => {
      if (innerWidth > 960) panel.current?.close();
      else setExpanded(false);
    };
    window.addEventListener("resize", resize);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded, path]);
  return (
    <header
      className={["mast", photo && "over", raised && "raised", hidden && !expanded && !menuOpen && "is-hidden"]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="frame mast-in">
        <Link href="/ar" className="brand" onClick={close}>
          <Image
            unoptimized
            src={lightLogo ? "/images/rawasi-logo-white.png" : "/images/rawasi-logo-color.png"}
            width={92}
            height={71}
            alt="رواسي العقارية"
            priority
          />
        </Link>
        <nav className="wide-nav" aria-label="التنقل الرئيسي">
          {links.map(([href, label]) => (
            <div key={href} ref={href === "/ar/projects" ? dropdown : null}>
              <Link href={href} onClick={close} aria-current={current(href) ? "page" : undefined}>
                {label}
              </Link>
              {href === "/ar/projects" && (
                <>
                  <button
                    type="button"
                    ref={button}
                    onClick={() => setExpanded(!expanded)}
                    aria-label="قائمة المشاريع"
                    aria-expanded={expanded}
                    aria-controls="quick-projects"
                  >
                    <ChevronDown size={16} />
                  </button>
                  <div className="quick" id="quick-projects" hidden={!expanded}>
                    {projects.map((p) => (
                      <Link key={p.slug} href={projectHref(p)} onClick={close}>
                        <Image src={p.image} width={68} height={46} alt="" />
                        <span>
                          {p.title}
                          <small>{cities.find((c) => c.slug === p.citySlug)?.name}</small>
                        </span>
                        <ArrowUpLeft size={17} />
                      </Link>
                    ))}
                    <Link href="/ar#world" onClick={close}>
                      خريطة المشاريع <ArrowUpLeft size={17} />
                    </Link>
                  </div>
                </>
              )}
            </div>
          ))}
        </nav>
        <div className="mast-actions">
          <Link className="connect" href="/ar/contact" onClick={close}>
            تواصل معنا <ArrowUpLeft size={19} />
          </Link>
          <button
            type="button"
            aria-label="فتح القائمة"
            className="hamburger"
            onClick={() => {
              setMenuOpen(true);
              panel.current?.showModal();
            }}
          >
            <Menu />
          </button>
        </div>
      </div>
      <dialog
        className="mobile-nav"
        aria-label="القائمة الرئيسية"
        ref={panel}
        onClose={() => setMenuOpen(false)}
        onClick={(e) => {
          if (e.target === panel.current) close();
        }}
      >
        <div>
          <div className="nav-top">
            <Image
              src="/images/rawasi-logo-color.png"
              unoptimized
              width={69}
              height={54}
              alt="رواسي العقارية"
            />
            <button type="button" onClick={close} aria-label="إغلاق القائمة">
              <X />
            </button>
          </div>
          <nav>
            {[...links, ["/ar/contact", "تواصل معنا"]].map(([href, label]) => (
              <Link key={href} href={href} onClick={close} aria-current={current(href) ? "page" : undefined}>
                {label}
                <ArrowUpLeft size={20} />
              </Link>
            ))}
          </nav>
          <a href={SITE.phoneHref}>
            <Phone size={19} />
            <bdi>{SITE.phone}</bdi>
          </a>
        </div>
      </dialog>
    </header>
  );
}
