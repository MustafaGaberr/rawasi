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
                <bdi dir="ltr">+966112386090</bdi>
              </a>
            </div>

            <div className="home-cta-channel">
              <span className="home-cta-channel-label">محادثة فورية</span>
              <a
                href={SITE.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="home-cta-wa-btn"
                aria-label="تواصل عبر واتساب +966112386090"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  <path d="M9.6 9.3c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.1.3 0 .5a7 7 0 0 0 3 2.7c.2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.2.1.3.3.3.5v.5c0 .4-.2.7-.6.9-.6.3-1.4.4-2.1.2a10.4 10.4 0 0 1-5.8-5.1c-.4-.8-.6-1.7-.4-2.6z" />
                </svg>
                <span>واتساب</span>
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
