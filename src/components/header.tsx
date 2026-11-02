"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpLeft, Globe2 } from "lucide-react";
import { navigation } from "@/lib/content";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>
      <header className="site-header">
        <div className="header-inner container">
          <Link
            href="/ar"
            aria-label="رواسي العقارية، الصفحة الرئيسية"
            onClick={() => setOpen(false)}
            className="brand"
          >
            <Image
              src="/images/rawasi-logo.jpeg"
              alt="رواسي العقارية"
              width={104}
              height={84}
              priority
            />
          </Link>
          <nav className="desktop-nav" aria-label="التنقل الرئيسي">
            {navigation.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={
                  (
                    n.href === "/ar"
                      ? pathname === n.href
                      : pathname.startsWith(n.href)
                  )
                    ? "page"
                    : undefined
                }
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <span className="language">
              <Globe2 size={16} aria-hidden="true" />
              العربية
            </span>
            <Link className="header-contact" href="/ar#contact">
              تواصل معنا
              <ArrowUpLeft size={17} aria-hidden="true" />
            </Link>
            <button
              ref={trigger}
              className="menu-toggle icon-button"
              aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <nav
            id="mobile-menu"
            className="mobile-nav"
            aria-label="التنقل للجوال"
          >
            {navigation.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === n.href ? "page" : undefined}
              >
                {n.label}
                <ArrowUpLeft size={18} aria-hidden="true" />
              </Link>
            ))}
            <Link href="/ar#contact" onClick={() => setOpen(false)}>
              تواصل معنا
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
