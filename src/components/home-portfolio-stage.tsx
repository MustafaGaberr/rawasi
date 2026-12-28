"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, Map } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projectHref, type City, type Project } from "@/lib/projects";
import { dispatchProjectFocus } from "@/lib/project-events";

/**
 * Otherlife-inspired Full-Screen Sequential Project Showcase.
 *
 * Architecture:
 *   - ZERO GSAP `pin: true` — uses native browser compositor `position: sticky` inside
 *     natural vertical flow chapters so scroll is 100% glitch-free and scales seamlessly
 *     from 1 to 4, 5, 6, or N dynamic projects.
 *   - Part 1: Hero chapter (`.ol-hero-chapter`) — full-bleed twilight aerial scene that
 *     softly scales down, tilts back slightly in 3D perspective, and rounds its corners
 *     on scroll to reveal the warm editorial statement below.
 *   - Part 2: Editorial statement bridge (`.ol-intro`) on `--color-bg-page`.
 *   - Part 3: Full-screen sequential project chapters (`#portfolio .ol-chapter`) —
 *     each project enters as a rounded inset 3D card, expands cleanly to full-bleed
 *     with settled metadata & center circular cue, then tilts/exits cleanly upward as
 *     the next project rises in from below separated by warm page ground.
 *   - Parallax transform (`.ol-media-parallax`) is strictly separated from CSS hover
 *     zoom (`.ol-card-img` / `.ol-card-img-alt`) so GSAP and CSS never conflict.
 */

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Strict project-provenance alternate image for hover crossfade.
 * Single-image projects return null and use a subtle slow zoom on their own render.
 */
function alternateImageFor(project: Project): string | null {
  if (project.slug === "north-industrial") {
    return "/images/rawasi/projects/p3-1.jpg";
  }
  return null;
}

export function HomePortfolioStage({
  projects,
  cities,
}: {
  projects: Project[];
  cities: City[];
}) {
  const rootRef = useRef<HTMLElement>(null);
  const heroChapterRef = useRef<HTMLDivElement>(null);
  const portfolioRef = useRef<HTMLDivElement>(null);
  const lastEmittedSlugRef = useRef<string | null>(null);

  const cityName = (citySlug: string) => cities.find((c) => c.slug === citySlug)?.name ?? "";

  const emitProjectFocus = useCallback((project: Project | undefined) => {
    if (!project) return;
    if (rootRef.current) {
      rootRef.current.dataset.lastCity = project.citySlug;
    }
    if (lastEmittedSlugRef.current === project.slug) return;
    lastEmittedSlugRef.current = project.slug;
    dispatchProjectFocus({ citySlug: project.citySlug, projectSlug: project.slug });
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const root = rootRef.current;
    const heroChapter = heroChapterRef.current;
    const portfolio = portfolioRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 769px) and (prefers-reduced-motion: no-preference)", () => {
      root.dataset.olMotion = "active";

      const ctx = gsap.context(() => {
        // Part 1: Hero chapter — full-bleed -> subtle 3D inset rounded card exiting upward
        if (heroChapter) {
          const heroFrame = heroChapter.querySelector<HTMLElement>(".ol-hero-frame");
          const heroImgWrap = heroChapter.querySelector<HTMLElement>(".ol-hero-img-wrap");
          const heroOverlay = heroChapter.querySelector<HTMLElement>(".ol-hero-overlay");

          if (heroFrame && heroImgWrap && heroOverlay) {
            gsap.set(heroFrame, {
              scale: 1,
              rotateX: 0,
              borderRadius: 0,
              transformOrigin: "50% 50%",
              force3D: true,
            });
            gsap.set(heroImgWrap, { scale: 1.04, force3D: true });
            gsap.set(heroOverlay, { opacity: 1, y: 0, force3D: true });

            const heroTl = gsap.timeline({
              scrollTrigger: {
                trigger: heroChapter,
                start: "top top",
                end: "bottom top",
                scrub: 0.25,
                invalidateOnRefresh: true,
              },
            });

            // 0.00 -> 0.16: crisp full-bleed opening hold
            heroTl.to({}, { duration: 0.16 }, 0);
            // 0.16 -> 0.55: hero opening copy fades out cleanly
            heroTl.to(
              heroOverlay,
              { opacity: 0, y: -32, duration: 0.39, ease: "power2.out" },
              0.16
            );
            // 0.16 -> 1.00: hero plane scales down, tilts back gently, and rounds corners
            heroTl.to(
              heroFrame,
              {
                scale: 0.91,
                rotateX: 6,
                borderRadius: 20,
                duration: 0.84,
                ease: "power1.inOut",
              },
              0.16
            );
            heroTl.to(
              heroImgWrap,
              { scale: 1.12, duration: 0.84, ease: "none" },
              0.16
            );
          }
        }

        // Part 3: Dynamic full-screen project chapters (works seamlessly for 1..N projects)
        if (portfolio) {
          const chapters = gsap.utils.toArray<HTMLElement>(".ol-chapter", portfolio);

          chapters.forEach((chapter, idx) => {
            const card = chapter.querySelector<HTMLElement>(".ol-card");
            const mediaParallax = chapter.querySelector<HTMLElement>(".ol-media-parallax");
            const content = chapter.querySelector<HTMLElement>(".ol-content");
            const topMeta = chapter.querySelector<HTMLElement>(".ol-top-meta");
            const centerCue = chapter.querySelector<HTMLElement>(".ol-center-cue");
            if (!card || !mediaParallax || !content || !topMeta || !centerCue) return;

            gsap.set(card, {
              scale: 0.9,
              rotateX: -6,
              borderRadius: 20,
              transformOrigin: "50% 50%",
              force3D: true,
            });
            gsap.set(mediaParallax, { scale: 1.12, force3D: true });
            gsap.set(content, { opacity: 0, y: 26, force3D: true });
            gsap.set(topMeta, { opacity: 0, y: -14, force3D: true });
            gsap.set(centerCue, { opacity: 0, scale: 0.88, force3D: true });

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: chapter,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.25,
                invalidateOnRefresh: true,
                onEnter: () => emitProjectFocus(projects[idx]),
                onEnterBack: () => emitProjectFocus(projects[idx]),
              },
            });

            // Entry (0.00 -> 0.415): rises inset/tilted, expands cleanly to full-bleed
            tl.to(
              card,
              {
                scale: 1,
                rotateX: 0,
                borderRadius: 0,
                duration: 0.415,
                ease: "power1.out",
              },
              0
            );
            tl.to(
              mediaParallax,
              { scale: 1.02, duration: 0.415, ease: "none" },
              0
            );
            tl.to(
              content,
              { opacity: 1, y: 0, duration: 0.165, ease: "power2.out" },
              0.25
            );
            tl.to(
              topMeta,
              { opacity: 1, y: 0, duration: 0.145, ease: "power2.out" },
              0.27
            );
            tl.to(
              centerCue,
              { opacity: 1, scale: 1, duration: 0.125, ease: "power2.out" },
              0.29
            );

            // Settled full-bleed hold (0.415 -> 0.585)
            tl.to({}, { duration: 0.17 }, 0.415);

            // Exit (0.585 -> 1.000): metadata clears, card scales down/tilts up cleanly
            tl.to(
              content,
              { opacity: 0, y: -18, duration: 0.14, ease: "power2.in" },
              0.585
            );
            tl.to(
              topMeta,
              { opacity: 0, y: -12, duration: 0.12, ease: "power2.in" },
              0.585
            );
            tl.to(
              centerCue,
              { opacity: 0, scale: 0.88, duration: 0.12, ease: "power2.in" },
              0.585
            );
            tl.to(
              card,
              {
                scale: 0.9,
                rotateX: 6,
                borderRadius: 20,
                duration: 0.415,
                ease: "power1.in",
              },
              0.585
            );
            tl.to(
              mediaParallax,
              { scale: 1.08, duration: 0.415, ease: "none" },
              0.585
            );
          });
        }
      }, root);

      return () => {
        ctx.revert();
        root.dataset.olMotion = "static";
      };
    });

    return () => {
      mm.revert();
    };
  }, [projects, emitProjectFocus]);

  function handleJumpToPortfolio(e: React.MouseEvent<HTMLAnchorElement>) {
    const target = portfolioRef.current;
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section
      ref={rootRef}
      className="hps ol-showcase"
      data-ol-motion="static"
      aria-label="رواسي العقارية ومشاريعها"
    >
      {/* Part 1: Full-Bleed Hero Chapter */}
      <div ref={heroChapterRef} className="ol-hero-chapter">
        <div className="ol-hero-sticky">
          <div className="ol-hero-frame">
            <div className="ol-hero-img-wrap" aria-hidden="true">
              <Image
                src="/images/rawasi-hero-aerial.jpg"
                alt=""
                fill
                priority
                sizes="100vw"
                className="ol-hero-img"
              />
            </div>
            <div className="ol-hero-scrim" aria-hidden="true" />
            <div className="ol-hero-overlay">
              <div className="frame ol-hero-inner">
                <div className="ol-hero-stack">
                  <p className="hps-eyebrow">
                    <span>رواسي العقارية</span>
                    <i aria-hidden="true" />
                    <span>منذ 2007</span>
                  </p>
                  <h1 className="hps-slogan" aria-label="ثبات الجذور واتساع الرؤية">
                    <strong>ثبات الجذور</strong>
                    <span>واتساع الرؤية</span>
                  </h1>
                  <p className="hps-subtitle">
                    تطوير واستثمار وإدارة عقارية عبر مشاريع سكنية وتجارية وصناعية في المملكة.
                  </p>
                  <div className="hps-hero-actions">
                    <Link className="hps-cta" href="/ar/projects">
                      استكشف مشاريعنا <ArrowUpLeft size={20} aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <a
                  className="hps-scroll-cue"
                  href="#portfolio"
                  onClick={handleJumpToPortfolio}
                >
                  <span>مرّر لاستكشاف المشاريع</span>
                  <ArrowDown size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part 2: Editorial Statement Bridge */}
      <div className="ol-intro">
        <div className="frame ol-intro-inner">
          <p className="ol-intro-kicker">مشاريع رواسي · جدة، الرياض، القصيم</p>
          <h2 className="ol-intro-statement">
            نطوّر وجهات <span className="ol-intro-accent">عمرانية وصناعية</span> تصنع قيمة مستدامة
            في المملكة.
          </h2>
          <div className="ol-intro-actions">
            <Link className="ol-intro-btn" href="/ar/projects">
              <span>استكشف جميع المشاريع</span>
              <ArrowUpLeft size={18} aria-hidden="true" />
            </Link>
            <Link className="ol-intro-map" href="#world">
              <Map size={18} aria-hidden="true" />
              <span>على الخريطة</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Part 3: Full-Screen Sequential Project Chapters */}
      <div ref={portfolioRef} id="portfolio" className="ol-portfolio">
        {projects.map((project, index) => {
          const city = cityName(project.citySlug);
          const altSrc = alternateImageFor(project);
          return (
            <article
              key={project.slug}
              className="ol-chapter"
              data-project-slug={project.slug}
            >
              <div className="ol-sticky">
                <Link
                  href={projectHref(project)}
                  className="hps-card ol-card"
                  data-has-alt={altSrc ? "true" : "false"}
                  aria-label={`${project.title} — ${city}، ${project.category}`}
                  onClick={() => emitProjectFocus(project)}
                  onFocus={() => emitProjectFocus(project)}
                >
                  <div className="ol-media-parallax" aria-hidden="true">
                    <Image
                      src={project.image}
                      alt=""
                      fill
                      sizes="100vw"
                      className="ol-card-img"
                    />
                    {altSrc && (
                      <Image
                        src={altSrc}
                        alt=""
                        fill
                        sizes="100vw"
                        className="ol-card-img-alt"
                      />
                    )}
                  </div>
                  <div className="ol-scrim" aria-hidden="true" />

                  <div className="ol-top-meta">
                    <span className="ol-counter" dir="ltr">
                      {pad2(index + 1)} / {pad2(projects.length)}
                    </span>
                    <span className="ol-city-badge">{city}</span>
                  </div>

                  <span className="ol-center-cue" aria-hidden="true">
                    <span>استكشف المشروع</span>
                    <ArrowUpLeft size={16} />
                  </span>

                  <div className="ol-content">
                    <div className="frame ol-content-grid">
                      <div className="ol-col-id">
                        <span className="ol-cat-pill">{project.category}</span>
                        <h3 className="ol-title">{project.title}</h3>
                      </div>
                      <div className="ol-col-overview">
                        <span className="ol-label">نبذة عن المشروع</span>
                        <span className="ol-rule" aria-hidden="true" />
                        <p className="ol-overview">{project.desc}</p>
                      </div>
                      <div className="ol-col-details">
                        <span className="ol-label">التصنيف والموقع</span>
                        <span className="ol-rule" aria-hidden="true" />
                        <p className="ol-meta-text">
                          {project.type} · {city}
                        </p>
                      </div>
                      <div className="ol-col-cta">
                        <span className="ol-cta-btn">
                          <span>تفاصيل المشروع</span>
                          <ArrowUpLeft size={17} aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
