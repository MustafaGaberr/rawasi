"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, Map } from "lucide-react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projectHref, type City, type Project } from "@/lib/projects";

/**
 * Unified Homepage Hero -> Projects Gallery Stage (Stage 03).
 *
 * Timeline contract (desktop pinned ScrollTrigger, end: "+=260%"):
 *   - Phase 1 (0.00 -> 0.42): Hero contraction reveal into settled 4-project gallery.
 *       Plan A (default): Codrops Demo 4 symmetrical horizontal clip contraction into a
 *         20% central strip (t=0.22..0.26) while the 4 project panels glide in edge-to-edge
 *         from both sides, then the center strip closes cleanly to 0% by t=0.42.
 *       Plan B (?reveal=b): Codrops Demo 1 vertical clip split contraction into the exact
 *         same settled 4-project gallery at t=0.42.
 *   - Phase 2 (0.42 -> 1.00): Reserved slot ("phase2-start" -> "phase2-end") for Stage 04
 *       curved horizontal scroll on `.hps-track` / `.hps-item`, with `.hps-card` ready
 *       for Stage 05 elastic expansion.
 */

const PHASE1_SETTLED_PROGRESS = 0.44;

function galleryImageFor(project: Project): string {
  if (project.slug === "palm-hills") {
    return "/images/projects/palm-hills-aerial.jpg";
  }
  return project.image;
}

export function HomePortfolioStage({
  projects,
  cities,
}: {
  projects: Project[];
  cities: City[];
}) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const heroMediaRef = useRef<HTMLDivElement>(null);
  const heroImgWrapRef = useRef<HTMLDivElement>(null);
  const heroOverlayRef = useRef<HTMLDivElement>(null);
  const galleryBarRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const cityName = (citySlug: string) => cities.find((c) => c.slug === citySlug)?.name ?? "";

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const root = rootRef.current;
    const stage = stageRef.current;
    const heroMedia = heroMediaRef.current;
    const heroImgWrap = heroImgWrapRef.current;
    const heroOverlay = heroOverlayRef.current;
    const galleryBar = galleryBarRef.current;
    const track = trackRef.current;
    if (!root || !stage || !heroMedia || !heroImgWrap || !heroOverlay || !galleryBar || !track) {
      return;
    }

    const revealPlan =
      new URLSearchParams(window.location.search).get("reveal") === "b" ? "b" : "a";

    const mm = gsap.matchMedia();

    mm.add("(min-width: 769px) and (prefers-reduced-motion: no-preference)", () => {
      // Apply pinned layout attribute synchronously so ScrollTrigger measures 100svh stage
      root.dataset.hpsMode = "pinned";

      const ctx = gsap.context(() => {
        const items = gsap.utils.toArray<HTMLElement>(".hps-item", track);
        const cardsMeta = gsap.utils.toArray<HTMLElement>(".hps-card-meta", track);
        const cardImgs = gsap.utils.toArray<HTMLElement>(".hps-card-media", track);

        // RTL visual order: items 0, 1 sit on the right half; items 2, 3 sit on the left half.
        const mid = Math.ceil(items.length / 2);
        const rightItems = items.slice(0, mid);
        const leftItems = items.slice(mid);

        // Initial inert states for keyboard / AT safety
        heroOverlay.inert = false;
        galleryBar.inert = true;

        const syncInteractivity = (progress: number) => {
          const heroHidden = progress > 0.14;
          const galleryReady = progress > 0.34;
          if (heroOverlay.inert !== heroHidden) {
            heroOverlay.inert = heroHidden;
          }
          if (galleryBar.inert !== !galleryReady) {
            galleryBar.inert = !galleryReady;
          }
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: "+=260%",
            pin: true,
            scrub: 0.55,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => syncInteractivity(self.progress),
            onRefresh: (self) => syncInteractivity(self.progress),
          },
        });

        triggerRef.current = tl.scrollTrigger ?? null;

        if (revealPlan === "a") {
          // Plan A (Codrops Demo 4 principle):
          // Symmetrical horizontal clip contraction to 20% central strip while side project
          // panels glide in edge-locked with zero blank gap, then center strip closes cleanly
          // to 0% so all 4 real Rawasi projects settle edge-to-edge.
          gsap.set(heroMedia, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, autoAlpha: 1 });
          gsap.set(heroImgWrap, { scale: 1.04 });
          gsap.set(heroOverlay, { opacity: 1, y: 0 });
          gsap.set(galleryBar, { opacity: 0, y: -12 });
          gsap.set(cardsMeta, { opacity: 0, y: 18 });
          gsap.set(cardImgs, { scale: 1.08 });
          gsap.set(rightItems, { xPercent: 200 });
          gsap.set(leftItems, { xPercent: -200 });

          // 0.00 -> 0.14: Hero opening copy settles out cleanly
          tl.to(
            heroOverlay,
            { opacity: 0, y: -28, duration: 0.14, ease: "power2.out" },
            0
          );

          // 0.04 -> 0.22: Contract hero to 20% central strip; side pairs stay edge-locked
          tl.to(
            heroMedia,
            { clipPath: "inset(0% 40% 0% 40%)", duration: 0.18, ease: "power2.inOut" },
            0.04
          );
          tl.to(
            heroImgWrap,
            { scale: 1.0, duration: 0.18, ease: "power2.inOut" },
            0.04
          );
          tl.to(
            rightItems,
            { xPercent: 40, duration: 0.18, ease: "power2.inOut" },
            0.04
          );
          tl.to(
            leftItems,
            { xPercent: -40, duration: 0.18, ease: "power2.inOut" },
            0.04
          );

          // 0.22 -> 0.26: Brief symmetrical hold on the 5-strip moment before closing center
          // 0.26 -> 0.40: Close temporary center brand strip cleanly to 0%; 4 real projects settle edge-to-edge
          tl.to(
            heroMedia,
            { clipPath: "inset(0% 50% 0% 50%)", duration: 0.14, ease: "power2.inOut" },
            0.26
          );
          tl.to(
            rightItems,
            { xPercent: 0, duration: 0.14, ease: "power2.inOut" },
            0.26
          );
          tl.to(
            leftItems,
            { xPercent: 0, duration: 0.14, ease: "power2.inOut" },
            0.26
          );
          tl.to(
            cardImgs,
            { scale: 1.0, duration: 0.34, ease: "power2.out" },
            0.06
          );
          tl.to(
            heroMedia,
            { autoAlpha: 0, duration: 0.05, ease: "power1.out" },
            0.37
          );
        } else {
          // Plan B (?reveal=b, Codrops Demo 1 principle):
          // Vertical clip contraction toward horizontal center line into the exact same
          // settled 4-project gallery row at t=0.42.
          gsap.set(heroMedia, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, autoAlpha: 1 });
          gsap.set(heroImgWrap, { scale: 1.04 });
          gsap.set(heroOverlay, { opacity: 1, y: 0 });
          gsap.set(galleryBar, { opacity: 0, y: -12 });
          gsap.set(cardsMeta, { opacity: 0, y: 18 });
          gsap.set(items, { yPercent: 6 });
          gsap.set(cardImgs, { scale: 1.08 });

          tl.to(
            heroOverlay,
            { opacity: 0, y: -24, duration: 0.12, ease: "power2.out" },
            0
          );
          tl.to(
            heroMedia,
            { clipPath: "inset(50% 0% 50% 0%)", duration: 0.34, ease: "power2.inOut" },
            0.04
          );
          tl.to(
            heroImgWrap,
            { scale: 1.1, duration: 0.34, ease: "power2.inOut" },
            0.04
          );
          tl.to(
            items,
            { yPercent: 0, duration: 0.32, stagger: 0.02, ease: "power2.out" },
            0.08
          );
          tl.to(
            cardImgs,
            { scale: 1.0, duration: 0.34, ease: "power2.out" },
            0.06
          );
          tl.to(
            heroMedia,
            { autoAlpha: 0, duration: 0.05, ease: "power1.out" },
            0.36
          );
        }

        // 0.31 -> 0.42: Reveal project captions and floating gallery bar
        tl.to(
          cardsMeta,
          { opacity: 1, y: 0, duration: 0.11, stagger: 0.015, ease: "power2.out" },
          0.31
        );
        tl.to(
          galleryBar,
          { opacity: 1, y: 0, duration: 0.11, ease: "power2.out" },
          0.31
        );

        // Reserve Phase 2 (0.42 -> 1.00) cleanly for Stage 04 curved horizontal scroll
        tl.addLabel("phase2-start", 0.42);
        tl.set({}, {}, 1.0);
        tl.addLabel("phase2-end", 1.0);

        // If the page loaded with #portfolio hash, jump cleanly to the settled gallery row
        if (window.location.hash === "#portfolio" && tl.scrollTrigger) {
          const st = tl.scrollTrigger;
          const targetY = st.start + (st.end - st.start) * PHASE1_SETTLED_PROGRESS;
          window.scrollTo({ top: targetY, behavior: "auto" });
        }
      }, root);

      return () => {
        triggerRef.current = null;
        heroOverlay.inert = false;
        galleryBar.inert = false;
        ctx.revert();
        root.dataset.hpsMode = "flow";
      };
    });

    const onHashChange = () => {
      if (window.location.hash === "#portfolio" && triggerRef.current) {
        const st = triggerRef.current;
        const targetY = st.start + (st.end - st.start) * PHASE1_SETTLED_PROGRESS;
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    };
    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("hashchange", onHashChange);
      mm.revert();
    };
  }, []);

  function handleJumpToPortfolio(e: React.MouseEvent<HTMLAnchorElement>) {
    const st = triggerRef.current;
    if (!st) return;
    e.preventDefault();
    const targetY = st.start + (st.end - st.start) * PHASE1_SETTLED_PROGRESS;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }

  return (
    <section
      ref={rootRef}
      className="hps"
      data-hps-mode="flow"
      aria-label="رواسي العقارية ومشاريعها"
    >
      <div ref={stageRef} className="hps-stage">
        {/* Layer 1: Hero Opening Media (contracts symmetrically in Plan A / vertically in Plan B) */}
        <div ref={heroMediaRef} className="hps-hero-media" aria-hidden="true">
          <div ref={heroImgWrapRef} className="hps-hero-img-wrap">
            <Image
              src="/images/rawasi-hero-aerial.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              className="hps-hero-img"
            />
          </div>
          <div className="hps-hero-scrim" />
        </div>

        {/* Layer 2: Centered Company Opening Stack */}
        <div ref={heroOverlayRef} className="hps-hero-overlay">
          <div className="frame hps-hero-inner">
            <div className="hps-hero-stack">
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

        {/* Layer 3: Real 4-Project Full-Height Gallery (Stage 04 & 05 ready structure) */}
        <div id="portfolio" className="hps-gallery">
          <div ref={galleryBarRef} className="hps-gallery-bar">
            <div className="hps-gallery-bar-inner">
              <div className="hps-gallery-title">
                <span className="hps-gallery-kicker">جدة، الرياض، القصيم</span>
                <h2>مشاريعنا</h2>
              </div>
              <div className="hps-gallery-links">
                <Link className="hps-bar-link" href="#world">
                  <Map size={18} aria-hidden="true" />
                  <span>على الخريطة</span>
                </Link>
                <Link className="hps-bar-link hps-bar-link-strong" href="/ar/projects">
                  <span>كل المشاريع</span>
                  <ArrowUpLeft size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <div ref={trackRef} className="hps-track">
            {projects.map((project, index) => {
              const city = cityName(project.citySlug);
              const imgSrc = galleryImageFor(project);
              return (
                <div key={project.slug} className="hps-item" data-index={index}>
                  <Link
                    href={projectHref(project)}
                    className="hps-card"
                    aria-label={`${project.title} — ${city}، ${project.category}`}
                  >
                    <div className="hps-card-media">
                      <Image
                        src={imgSrc}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 84vw, 28vw"
                        className="hps-card-img"
                      />
                    </div>
                    <div className="hps-card-scrim" aria-hidden="true" />
                    <div className="hps-card-meta">
                      <div className="hps-card-top">
                        <span className="hps-card-num" dir="ltr">
                          0{index + 1}
                        </span>
                        <span className="hps-card-arrow" aria-hidden="true">
                          <ArrowUpLeft size={18} />
                        </span>
                      </div>
                      <h3 className="hps-card-title">{project.title}</h3>
                      <p className="hps-card-sub">
                        {city} · {project.category}
                      </p>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
