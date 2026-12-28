"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { SITE } from "@/lib/data/rawasi";

type RevealState = "ready" | "armed" | "shown";

export function HomeContactCta() {
  const sectionRef = useRef<HTMLElement>(null);
  const [reveal, setReveal] = useState<RevealState>("ready");

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      return;
    }

    const rafId = window.requestAnimationFrame(() => {
      setReveal("armed");
    });

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setReveal("shown");
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(el);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="home-cta"
      id="contact"
      aria-labelledby="home-contact-title"
      data-reveal={reveal}
    >
      <div className="frame">
        <div className="home-cta-inner">
          <p className="home-cta-eyebrow">
            <span className="home-cta-rule" aria-hidden="true" />
            <span>تواصل معنا</span>
          </p>

          <h2 id="home-contact-title" className="home-cta-title">
            <span className="home-cta-line">
              <span className="home-cta-line-inner">لديك أرض أو مشروع</span>
            </span>
            <span className="home-cta-line">
              <span className="home-cta-line-inner">
                وتفكّر في <span className="home-cta-accent">الخطوة التالية</span>؟
              </span>
            </span>
          </h2>

          <p className="home-cta-copy">
            حدّثنا عن موقع عقارك وما تودّ تحقيقه، وسنناقش معك كيف يمكن لفريق رواسي مساعدتك.
          </p>

          <div className="home-cta-action">
            <Link href="/ar/contact" className="home-cta-btn">
              <span>ناقش مشروعك معنا</span>
              <ArrowUpLeft size={20} aria-hidden="true" />
            </Link>
          </div>

          <div className="home-cta-channels" aria-label="قنوات التواصل المباشر">
            <div className="home-cta-channel">
              <span className="home-cta-channel-label">البريد الإلكتروني</span>
              <a href={`mailto:${SITE.email}`} className="home-cta-channel-link">
                <bdi dir="ltr">{SITE.email}</bdi>
              </a>
            </div>

            <div className="home-cta-channel">
              <span className="home-cta-channel-label">الهاتف</span>
              <a href={SITE.phoneHref} className="home-cta-channel-link">
                <bdi dir="ltr">{SITE.phone}</bdi>
              </a>
            </div>

            <div className="home-cta-channel">
              <span className="home-cta-channel-label">واتساب</span>
              <a
                href={SITE.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="home-cta-channel-link"
              >
                <bdi dir="ltr">{SITE.whatsapp}</bdi>
                <ArrowUpLeft
                  size={15}
                  aria-hidden="true"
                  className="home-cta-channel-arrow"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
