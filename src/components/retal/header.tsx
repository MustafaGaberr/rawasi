"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Mail, MapPin, MessageCircle, Phone, X } from "lucide-react";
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
  const closeTimer = useRef<number | null>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const dropdown = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const photo = path === "/" || path === "/ar" || path.startsWith("/ar/projects/");
  const lightLogo = photo || raised;
  const current = (href: string) => path === href || (href !== "/ar" && path.startsWith(href + "/"));

  const openQuick = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setExpanded(true);
  };

  const scheduleCloseQuick = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setExpanded(false), 160);
  };

  function close() {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setExpanded(false);
    setMenuOpen(false);
    panel.current?.close();
  }

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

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
          {links.map(([href, label]) => {
            const isProjects = href === "/ar/projects";
            return (
              <div
                key={href}
                ref={isProjects ? dropdown : null}
                className={isProjects ? "has-quick" : undefined}
                onMouseEnter={isProjects ? openQuick : undefined}
                onMouseLeave={isProjects ? scheduleCloseQuick : undefined}
              >
                <Link href={href} onClick={close} aria-current={current(href) ? "page" : undefined}>
                  {label}
                </Link>
                {isProjects && (
                  <>
                    <button
                      type="button"
                      ref={button}
                      onClick={() => setExpanded((v) => !v)}
                      aria-label="قائمة المشاريع"
                      aria-expanded={expanded}
                      aria-controls="quick-projects"
                    >
                      <ChevronDown size={15} aria-hidden="true" />
                    </button>
                    <div
                      className={`quick ${expanded ? "is-open" : ""}`}
                      id="quick-projects"
                      aria-hidden={!expanded}
                    >
                      <div className="quick-head">
                        <span className="quick-kicker">محفظة رواسي</span>
                        <span className="quick-count">{projects.length} مشاريع</span>
                      </div>
                      <div className="quick-grid">
                        {projects.map((p) => (
                          <Link
                            key={p.slug}
                            href={projectHref(p)}
                            className="quick-item"
                            onClick={close}
                            tabIndex={expanded ? undefined : -1}
                          >
                            <span className="quick-thumb">
                              <Image src={p.image} width={76} height={54} alt="" />
                            </span>
                            <span className="quick-meta">
                              <strong>{p.title}</strong>
                              <small>
                                {cities.find((c) => c.slug === p.citySlug)?.name} · {p.category}
                              </small>
                            </span>
                          </Link>
                        ))}
                      </div>
                      <div className="quick-foot">
                        <Link
                          href="/ar#world"
                          className="quick-foot-link"
                          onClick={close}
                          tabIndex={expanded ? undefined : -1}
                        >
                          <MapPin size={15} aria-hidden="true" />
                          <span>خريطة المشاريع</span>
                        </Link>
                        <Link
                          href="/ar/projects"
                          className="quick-foot-all"
                          onClick={close}
                          tabIndex={expanded ? undefined : -1}
                        >
                          عرض جميع المشاريع
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </nav>
        <div className="mast-actions">
          <Link className="connect" href="/ar/contact" onClick={close}>
            تواصل معنا
          </Link>
          <button
            type="button"
            aria-label="فتح القائمة"
            aria-expanded={menuOpen}
            className="hamburger"
            onClick={() => {
              setMenuOpen(true);
              panel.current?.showModal();
            }}
          >
            <span className="hb-lines" aria-hidden="true">
              <i />
              <i />
            </span>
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
        <div className="mnav-shell">
          <div className="mnav-head">
            <Image
              src="/images/rawasi-logo-white.png"
              unoptimized
              width={78}
              height={60}
              alt="رواسي العقارية"
            />
            <button type="button" className="mnav-close" onClick={close} aria-label="إغلاق القائمة">
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="mnav-body">
            <nav className="mnav-links" aria-label="روابط الموقع">
              {links.map(([href, label], idx) => (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  aria-current={current(href) ? "page" : undefined}
                >
                  <span className="mnav-idx" dir="ltr">
                    0{idx + 1}
                  </span>
                  <span className="mnav-label">{label}</span>
                </Link>
              ))}
            </nav>

            {projects.length > 0 && (
              <div className="mnav-projects">
                <p className="mnav-sublabel">مشاريعنا</p>
                <div className="mnav-chips">
                  {projects.map((p) => (
                    <Link key={p.slug} href={projectHref(p)} className="mnav-chip" onClick={close}>
                      <span className="mnav-chip-dot" aria-hidden="true" />
                      <span>{p.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mnav-foot">
            <Link href="/ar/contact" className="mnav-cta" onClick={close}>
              تواصل معنا
            </Link>
            <div className="mnav-quick">
              <a href={SITE.phoneHref} aria-label="اتصال هاتفي">
                <Phone size={16} aria-hidden="true" />
                <span>اتصال</span>
              </a>
              <a
                href={SITE.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="واتساب"
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>واتساب</span>
              </a>
              <a href={`mailto:${SITE.email}`} aria-label="البريد الإلكتروني">
                <Mail size={16} aria-hidden="true" />
                <span>البريد</span>
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
