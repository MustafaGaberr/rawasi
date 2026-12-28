"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Map } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projectHref, type City, type Project } from "@/lib/projects";
import { dispatchProjectFocus } from "@/lib/project-events";

/**
 * Unified Homepage Hero -> Projects Gallery Stage (Option A1 experiment).
 *
 * Timeline contract (desktop pinned ScrollTrigger, single owner on `.hps-stage`):
 *   - When `items.length <= 4` (current 4 projects):
 *       Single clean scroll reveal (Plan A: Codrops Demo 4 horizontal clip contraction;
 *       Plan B `?reveal=b`: Codrops Demo 1 vertical clip split contraction). All 4 project
 *       cards slide in edge-to-edge and stay rock-solid at `x: 0, y: 0, rotation: 0, scale: 1`
 *       with an explicit settled dwell window (`0.78 -> 1.00`) for Elastic Hover + alt-image
 *       crossfade before unpinning smoothly into «عن رواسي». Zero leftward shove, zero reversal.
 *   - When `items.length > 4` (future dynamic projects):
 *       Same Plan A / Plan B reveal completes by `0.45`, followed by a single-direction
 *       deterministic horizontal overflow slide driven purely on `.hps-track` (`x: maxShift * p2`)
 *       inside `ScrollTrigger.onUpdate` — never competing with Phase 1 item transforms.
 *   - Elastic Interaction (on `.hps-card` inside fixed-box `.hps-item`):
 *       Absolute-positioned `.hps-card` widens smoothly while immediate neighbors compress
 *       without ever mutating `.hps-item` layout width (preserving ResizeObserver & pin math).
 *       Includes scroll-pointer guard, fast scroll-collapse, verified alternate-image crossfade,
 *       rich Arabic overlay reveal, mobile snap-rail active tracking, and `rawasi:project-focus`.
 */

const OVERFLOW_PHASE1_END = 0.45;
const SETTLED_SINGLE_PROGRESS = 0.84;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function galleryImageFor(project: Project): string {
  if (project.slug === "palm-hills") {
    return "/images/projects/palm-hills-aerial.jpg";
  }
  return project.image;
}

/**
 * Strict project-provenance alternate image for hover/focus crossfade.
 * Single-image projects return null and use a subtle slow zoom on their own render.
 */
function alternateImageFor(project: Project): string | null {
  if (project.slug === "north-industrial") {
    return "/images/rawasi/projects/p3-1.jpg";
  }
  if (project.slug === "palm-hills") {
    return "/images/projects/palm-hills.jpg";
  }
  return null;
}

type ElasticState = "rest" | "expanded" | "compressed" | "receded";

function elasticCardStyle(
  index: number,
  expandedIndex: number | null,
  total: number
): { state: ElasticState; width: string; left: string } {
  if (expandedIndex === null || total <= 1) {
    return { state: "rest", width: "100%", left: "50%" };
  }
  if (total === 2) {
    if (expandedIndex === 0) {
      return index === 0
        ? { state: "expanded", width: "126%", left: "37%" }
        : { state: "compressed", width: "74%", left: "37%" };
    }
    return index === 1
      ? { state: "expanded", width: "126%", left: "63%" }
      : { state: "compressed", width: "74%", left: "63%" };
  }

  // Rightmost edge card in RTL (index 0): expands strictly inward to the left
  if (expandedIndex === 0) {
    if (index === 0) return { state: "expanded", width: "136%", left: "32%" };
    if (index === 1) return { state: "compressed", width: "74%", left: "27%" };
    if (index === 2) return { state: "compressed", width: "90%", left: "45%" };
    return { state: "receded", width: "100%", left: "50%" };
  }

  // Leftmost edge card in RTL (index total - 1): expands strictly inward to the right
  if (expandedIndex === total - 1) {
    if (index === total - 1) return { state: "expanded", width: "136%", left: "68%" };
    if (index === total - 2) return { state: "compressed", width: "74%", left: "73%" };
    if (index === total - 3) return { state: "compressed", width: "90%", left: "55%" };
    return { state: "receded", width: "100%", left: "50%" };
  }

  // Middle card: symmetric expansion with immediate RTL right (k-1) & left (k+1) compression
  if (index === expandedIndex) {
    return { state: "expanded", width: "140%", left: "50%" };
  }
  if (index === expandedIndex - 1) {
    return { state: "compressed", width: "80%", left: "60%" };
  }
  if (index === expandedIndex + 1) {
    return { state: "compressed", width: "80%", left: "40%" };
  }
  return { state: "receded", width: "100%", left: "50%" };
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
  const progressCountRef = useRef<HTMLSpanElement>(null);
  const progressFillRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  // Stage 05 Elastic Gallery & Scroll-Pointer Guard state
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [mobileActiveIndex, setMobileActiveIndex] = useState<number>(0);
  const expandedSourceRef = useRef<"pointer" | "focus" | null>(null);
  const pointerMovedAfterScrollRef = useRef<boolean>(true);
  const lastPointerPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastScrollProgressRef = useRef<number>(0);
  const lastEmittedSlugRef = useRef<string | null>(null);
  const settledProgressRef = useRef<number>(SETTLED_SINGLE_PROGRESS);
  const scrollingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const markScrollingBriefly = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    root.dataset.hpsScrolling = "true";
    if (scrollingTimerRef.current !== null) {
      clearTimeout(scrollingTimerRef.current);
    }
    scrollingTimerRef.current = setTimeout(() => {
      scrollingTimerRef.current = null;
      if (rootRef.current) {
        delete rootRef.current.dataset.hpsScrolling;
      }
    }, 180);
  }, []);

  const cityName = (citySlug: string) => cities.find((c) => c.slug === citySlug)?.name ?? "";
  const visibleCols = Math.min(Math.max(projects.length, 1), 4);
  const itemBasis = `${100 / visibleCols}%`;

  const emitProjectFocus = useCallback((project: Project | undefined) => {
    if (!project) return;
    if (rootRef.current) {
      rootRef.current.dataset.lastCity = project.citySlug;
    }
    if (lastEmittedSlugRef.current === project.slug) return;
    lastEmittedSlugRef.current = project.slug;
    dispatchProjectFocus({ citySlug: project.citySlug, projectSlug: project.slug });
  }, []);

  const canElasticHover = useCallback((): boolean => {
    if (typeof window === "undefined") return false;
    if (galleryBarRef.current?.inert) return false;
    if (!pointerMovedAfterScrollRef.current) return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (!window.matchMedia("(hover: hover)").matches) return false;
    if (!window.matchMedia("(min-width: 769px)").matches) return false;
    return true;
  }, []);

  // Scroll-Pointer Guard: block accidental hover expansion while cards scroll under an idle pointer
  useEffect(() => {
    const onScroll = () => {
      pointerMovedAfterScrollRef.current = false;
      if (expandedSourceRef.current === "pointer") {
        expandedSourceRef.current = null;
        markScrollingBriefly();
        setExpandedIndex(null);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const prev = lastPointerPosRef.current;
      if (!prev) {
        lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
        return;
      }
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      if (dx * dx + dy * dy >= 16) {
        lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
        pointerMovedAfterScrollRef.current = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      if (scrollingTimerRef.current !== null) {
        clearTimeout(scrollingTimerRef.current);
        scrollingTimerRef.current = null;
      }
    };
  }, [markScrollingBriefly]);

  // Mobile (<= 768px) active snapped card observer (keeps native scroll-snap untouched)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || projects.length === 0) return;

    const mq = window.matchMedia("(max-width: 768px)");
    let observer: IntersectionObserver | null = null;

    const setup = () => {
      observer?.disconnect();
      observer = null;
      if (!mq.matches) return;

      const items = Array.from(track.querySelectorAll<HTMLElement>(".hps-item"));
      if (items.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          let bestIndex = -1;
          let bestRatio = 0;
          for (const entry of entries) {
            if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
              const idx = Number((entry.target as HTMLElement).dataset.index);
              if (!Number.isNaN(idx)) {
                bestRatio = entry.intersectionRatio;
                bestIndex = idx;
              }
            }
          }
          if (bestIndex >= 0) {
            setMobileActiveIndex(bestIndex);
            emitProjectFocus(projects[bestIndex]);
          }
        },
        { root: track, threshold: [0.55, 0.75] }
      );

      for (const el of items) {
        observer.observe(el);
      }
    };

    setup();
    mq.addEventListener("change", setup);
    return () => {
      mq.removeEventListener("change", setup);
      observer?.disconnect();
    };
  }, [projects, emitProjectFocus]);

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

    // If zero projects exist, keep static flow mode with zero dead scroll runway
    if (projects.length === 0) {
      root.dataset.hpsMode = "flow";
      return;
    }

    const revealPlan =
      new URLSearchParams(window.location.search).get("reveal") === "b" ? "b" : "a";

    const mm = gsap.matchMedia();

    mm.add("(min-width: 769px) and (prefers-reduced-motion: no-preference)", () => {
      // Apply pinned layout attribute synchronously so ScrollTrigger measures 100svh stage
      root.dataset.hpsMode = "pinned";

      let resizeObserver: ResizeObserver | null = null;
      let resizeRaf = 0;

      const ctx = gsap.context(() => {
        const items = gsap.utils.toArray<HTMLElement>(".hps-item", track);
        const cardsMeta = gsap.utils.toArray<HTMLElement>(".hps-card-meta", track);
        const cardImgs = gsap.utils.toArray<HTMLElement>(".hps-card-media", track);
        const progressCount = progressCountRef.current;
        const progressFill = progressFillRef.current;

        const hasHorizontalOverflow = items.length > 4;
        const phase1End = hasHorizontalOverflow ? OVERFLOW_PHASE1_END : 0.78;
        const pinPercent = hasHorizontalOverflow
          ? Math.min(300, 145 + (items.length - 4) * 42)
          : 145;
        settledProgressRef.current = hasHorizontalOverflow
          ? OVERFLOW_PHASE1_END
          : SETTLED_SINGLE_PROGRESS;

        // RTL visual order: first half of visible columns sit on the right; remaining on the left.
        const mid = Math.ceil(Math.min(items.length, 4) / 2);
        const rightItems = items.slice(0, mid);
        const leftItems = items.slice(mid);

        // Initial inert states for keyboard / AT safety
        heroOverlay.inert = false;
        galleryBar.inert = true;
        track.dataset.hpsCurved = "false";

        const measureOverflow = () => {
          const vw = stage.clientWidth || window.innerWidth;
          // offsetLeft / offsetWidth are untransformed layout coordinates (safe under active GSAP transforms)
          const centers = items.map((el) => el.offsetLeft + el.offsetWidth / 2);
          const lastLeft = items[items.length - 1]?.offsetLeft ?? 0;
          // In RTL flex row, overflow items beyond column 4 sit at negative offsetLeft;
          // shifting .hps-track rightward (+x) reveals them cleanly in a single direction.
          const maxShift = hasHorizontalOverflow ? Math.max(0, -lastLeft) : 0;
          return { vw, centers, maxShift };
        };

        let overflowGeo = measureOverflow();
        let lastActiveIndex = -1;

        const updateProgressUI = (activeIndex: number, p2: number) => {
          if (progressFill) {
            progressFill.style.transform = `scaleX(${clamp(p2, 0, 1).toFixed(4)})`;
          }
          if (activeIndex !== lastActiveIndex) {
            if (lastActiveIndex >= 0 && items[lastActiveIndex]) {
              items[lastActiveIndex].removeAttribute("data-active");
            }
            if (items[activeIndex]) {
              items[activeIndex].setAttribute("data-active", "true");
            }
            if (progressCount) {
              progressCount.textContent = `${pad2(activeIndex + 1)} / ${pad2(items.length)}`;
            }
            lastActiveIndex = activeIndex;
          }
        };

        const applyOverflowTrack = (progress: number) => {
          if (!hasHorizontalOverflow) {
            gsap.set(track, { x: 0 });
            return;
          }
          const p2 = clamp((progress - OVERFLOW_PHASE1_END) / (1 - OVERFLOW_PHASE1_END), 0, 1);
          if (p2 <= 0) {
            gsap.set(track, { x: 0 });
            updateProgressUI(0, 0);
            return;
          }
          const trackX = overflowGeo.maxShift * p2;
          gsap.set(track, { x: trackX, force3D: true });

          const halfVw = overflowGeo.vw / 2;
          let closestIndex = 0;
          let closestDist = Infinity;
          for (let i = 0; i < items.length; i++) {
            const absDist = Math.abs(overflowGeo.centers[i] + trackX - halfVw);
            if (absDist < closestDist) {
              closestDist = absDist;
              closestIndex = i;
            }
          }
          updateProgressUI(closestIndex, p2);
        };

        const syncInteractivity = (progress: number) => {
          const heroHidden = progress > (hasHorizontalOverflow ? 0.14 : 0.24);
          const galleryReady = progress > (hasHorizontalOverflow ? 0.38 : 0.64);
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
            end: `+=${pinPercent}%`,
            pin: true,
            scrub: 0.35,
            fastScrollEnd: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              syncInteractivity(self.progress);
              applyOverflowTrack(self.progress);
              if (Math.abs(self.progress - lastScrollProgressRef.current) > 0.0015) {
                lastScrollProgressRef.current = self.progress;
                pointerMovedAfterScrollRef.current = false;
                if (expandedSourceRef.current === "pointer") {
                  expandedSourceRef.current = null;
                  markScrollingBriefly();
                  setExpandedIndex(null);
                }
              }
            },
            onRefresh: (self) => {
              overflowGeo = measureOverflow();
              syncInteractivity(self.progress);
              applyOverflowTrack(self.progress);
            },
          },
        });

        triggerRef.current = tl.scrollTrigger ?? null;

        if (revealPlan === "a") {
          // Plan A (Codrops Demo 4 principle):
          // Symmetrical horizontal clip contraction to 20% central strip while side project
          // panels glide in edge-locked with zero blank gap, then center strip closes cleanly
          // to 0% so all real Rawasi projects settle edge-to-edge and stay rock-solid.
          gsap.set(heroMedia, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, autoAlpha: 1 });
          gsap.set(heroImgWrap, { scale: 1.04, force3D: true });
          gsap.set(heroOverlay, { opacity: 1, y: 0 });
          gsap.set(galleryBar, { opacity: 0, y: -12 });
          gsap.set(cardsMeta, { opacity: 0, y: 18 });
          gsap.set(cardImgs, { scale: 1.08, force3D: true });
          gsap.set(rightItems, { xPercent: 200, force3D: true });
          gsap.set(leftItems, { xPercent: -200, force3D: true });

          if (!hasHorizontalOverflow) {
            // 0.00 -> 0.24: Hero opening copy settles out cleanly
            tl.to(
              heroOverlay,
              { opacity: 0, y: -28, duration: 0.24, ease: "power2.out" },
              0
            );
            // 0.06 -> 0.44: Contract hero to 20% central strip; side pairs stay edge-locked
            tl.to(
              heroMedia,
              { clipPath: "inset(0% 40% 0% 40%)", duration: 0.38, ease: "power2.inOut" },
              0.06
            );
            tl.to(
              heroImgWrap,
              { scale: 1.0, duration: 0.38, ease: "power2.inOut" },
              0.06
            );
            tl.to(
              rightItems,
              { xPercent: 40, duration: 0.38, ease: "power2.inOut" },
              0.06
            );
            tl.to(
              leftItems,
              { xPercent: -40, duration: 0.38, ease: "power2.inOut" },
              0.06
            );
            // 0.44 -> 0.50: Brief symmetrical hold on the 5-strip moment before closing center
            // 0.50 -> 0.78: Close temporary center brand strip cleanly to 0%
            tl.to(
              heroMedia,
              { clipPath: "inset(0% 50% 0% 50%)", duration: 0.28, ease: "power2.inOut" },
              0.5
            );
            tl.to(
              rightItems,
              { xPercent: 0, duration: 0.28, ease: "power2.inOut" },
              0.5
            );
            tl.to(
              leftItems,
              { xPercent: 0, duration: 0.28, ease: "power2.inOut" },
              0.5
            );
            tl.to(
              cardImgs,
              { scale: 1.0, duration: 0.7, ease: "power2.out" },
              0.08
            );
            tl.to(
              heroMedia,
              { autoAlpha: 0, duration: 0.05, ease: "power1.out" },
              0.73
            );
          } else {
            // Overflow mode (>4 projects): same Plan A reveal packed cleanly into 0.00 -> 0.45
            tl.to(
              heroOverlay,
              { opacity: 0, y: -28, duration: 0.14, ease: "power2.out" },
              0
            );
            tl.to(
              heroMedia,
              { clipPath: "inset(0% 40% 0% 40%)", duration: 0.2, ease: "power2.inOut" },
              0.04
            );
            tl.to(
              heroImgWrap,
              { scale: 1.0, duration: 0.2, ease: "power2.inOut" },
              0.04
            );
            tl.to(
              rightItems,
              { xPercent: 40, duration: 0.2, ease: "power2.inOut" },
              0.04
            );
            tl.to(
              leftItems,
              { xPercent: -40, duration: 0.2, ease: "power2.inOut" },
              0.04
            );
            tl.to(
              heroMedia,
              { clipPath: "inset(0% 50% 0% 50%)", duration: 0.17, ease: "power2.inOut" },
              0.28
            );
            tl.to(
              rightItems,
              { xPercent: 0, duration: 0.17, ease: "power2.inOut" },
              0.28
            );
            tl.to(
              leftItems,
              { xPercent: 0, duration: 0.17, ease: "power2.inOut" },
              0.28
            );
            tl.to(
              cardImgs,
              { scale: 1.0, duration: 0.4, ease: "power2.out" },
              0.05
            );
            tl.to(
              heroMedia,
              { autoAlpha: 0, duration: 0.05, ease: "power1.out" },
              0.4
            );
          }
        } else {
          // Plan B (?reveal=b, Codrops Demo 1 principle):
          // Vertical clip contraction toward horizontal center line into the exact same
          // settled flat gallery row.
          gsap.set(heroMedia, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, autoAlpha: 1 });
          gsap.set(heroImgWrap, { scale: 1.04, force3D: true });
          gsap.set(heroOverlay, { opacity: 1, y: 0 });
          gsap.set(galleryBar, { opacity: 0, y: -12 });
          gsap.set(cardsMeta, { opacity: 0, y: 18 });
          gsap.set(items, { yPercent: 6, force3D: true });
          gsap.set(cardImgs, { scale: 1.08, force3D: true });

          if (!hasHorizontalOverflow) {
            tl.to(
              heroOverlay,
              { opacity: 0, y: -24, duration: 0.22, ease: "power2.out" },
              0
            );
            tl.to(
              heroMedia,
              { clipPath: "inset(50% 0% 50% 0%)", duration: 0.68, ease: "power2.inOut" },
              0.06
            );
            tl.to(
              heroImgWrap,
              { scale: 1.1, duration: 0.68, ease: "power2.inOut" },
              0.06
            );
            tl.to(
              items,
              { yPercent: 0, duration: 0.53, stagger: 0.03, ease: "power2.out" },
              0.12
            );
            tl.to(
              cardImgs,
              { scale: 1.0, duration: 0.66, ease: "power2.out" },
              0.08
            );
            tl.to(
              heroMedia,
              { autoAlpha: 0, duration: 0.06, ease: "power1.out" },
              0.7
            );
          } else {
            tl.to(
              heroOverlay,
              { opacity: 0, y: -24, duration: 0.13, ease: "power2.out" },
              0
            );
            tl.to(
              heroMedia,
              { clipPath: "inset(50% 0% 50% 0%)", duration: 0.39, ease: "power2.inOut" },
              0.04
            );
            tl.to(
              heroImgWrap,
              { scale: 1.1, duration: 0.39, ease: "power2.inOut" },
              0.04
            );
            tl.to(
              items,
              { yPercent: 0, duration: 0.24, stagger: 0.02, ease: "power2.out" },
              0.07
            );
            tl.to(
              cardImgs,
              { scale: 1.0, duration: 0.38, ease: "power2.out" },
              0.05
            );
            tl.to(
              heroMedia,
              { autoAlpha: 0, duration: 0.05, ease: "power1.out" },
              0.4
            );
          }
        }

        // Reveal project captions and floating gallery bar cleanly inside Phase 1 end
        if (!hasHorizontalOverflow) {
          tl.to(
            cardsMeta,
            { opacity: 1, y: 0, duration: 0.145, stagger: 0.025, ease: "power2.out" },
            0.56
          );
          tl.to(
            galleryBar,
            { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" },
            0.56
          );
          // 0.78 -> 1.00: Settled dwell window for Elastic Hover before unpinning to «عن رواسي»
          tl.to({}, { duration: 0.22 }, 0.78);
        } else {
          tl.to(
            cardsMeta,
            { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" },
            0.33
          );
          tl.to(
            galleryBar,
            { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" },
            0.33
          );
          // 0.45 -> 1.00: Scroll range mapped directly to deterministic single-direction track shift
          tl.to({}, { duration: 1 - phase1End }, phase1End);
        }

        // Initialize track resting state cleanly
        applyOverflowTrack(0);

        // Recompute resting geometry cleanly on stage resize (debounced via rAF)
        if (typeof ResizeObserver !== "undefined") {
          let lastW = stage.clientWidth;
          let lastH = stage.clientHeight;
          resizeObserver = new ResizeObserver(() => {
            const w = stage.clientWidth;
            const h = stage.clientHeight;
            if (w === lastW && h === lastH) return;
            lastW = w;
            lastH = h;
            cancelAnimationFrame(resizeRaf);
            resizeRaf = requestAnimationFrame(() => {
              overflowGeo = measureOverflow();
              ScrollTrigger.refresh();
            });
          });
          resizeObserver.observe(stage);
        }

        // If the page loaded with #portfolio hash, jump cleanly to the settled gallery row
        if (window.location.hash === "#portfolio" && tl.scrollTrigger) {
          const st = tl.scrollTrigger;
          const targetY = st.start + (st.end - st.start) * settledProgressRef.current;
          window.scrollTo({ top: targetY, behavior: "auto" });
        }
      }, root);

      return () => {
        cancelAnimationFrame(resizeRaf);
        resizeObserver?.disconnect();
        triggerRef.current = null;
        heroOverlay.inert = false;
        galleryBar.inert = false;
        delete track.dataset.hpsCurved;
        delete root.dataset.hpsScrolling;
        ctx.revert();
        root.dataset.hpsMode = "flow";
      };
    });

    const onHashChange = () => {
      if (window.location.hash === "#portfolio" && triggerRef.current) {
        const st = triggerRef.current;
        const targetY = st.start + (st.end - st.start) * settledProgressRef.current;
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    };
    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("hashchange", onHashChange);
      mm.revert();
    };
  }, [projects.length, markScrollingBriefly]);

  function handleItemPointerEnter(index: number, e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    if (!canElasticHover()) return;
    expandedSourceRef.current = "pointer";
    setExpandedIndex(index);
    emitProjectFocus(projects[index]);
  }

  function handleItemPointerMove(index: number, e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    if (expandedIndex === index) return;
    if (!canElasticHover()) return;
    expandedSourceRef.current = "pointer";
    setExpandedIndex(index);
    emitProjectFocus(projects[index]);
  }

  function handleTrackPointerLeave(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    if (expandedSourceRef.current === "pointer") {
      expandedSourceRef.current = null;
      setExpandedIndex(null);
    }
  }

  function handleCardFocus(index: number) {
    emitProjectFocus(projects[index]);
    if (typeof window !== "undefined") {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const desktop = window.matchMedia("(min-width: 769px)").matches;
      if (!reduced && desktop) {
        expandedSourceRef.current = "focus";
        setExpandedIndex(index);
      }
    }
  }

  function handleCardBlur(e: React.FocusEvent<HTMLAnchorElement>) {
    const nextTarget = e.relatedTarget as Node | null;
    if (trackRef.current && nextTarget && trackRef.current.contains(nextTarget)) {
      return;
    }
    if (expandedSourceRef.current === "focus") {
      expandedSourceRef.current = null;
      setExpandedIndex(null);
    }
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
          </div>
        </div>

        {/* Layer 3: Real Project Full-Height Gallery (Stage 04 curved scroll & Stage 05 ready) */}
        <div id="portfolio" className="hps-gallery">
          <div ref={galleryBarRef} className="hps-gallery-bar">
            <div className="hps-gallery-bar-inner">
              <div className="hps-gallery-title">
                <span className="hps-gallery-kicker">جدة، الرياض، القصيم</span>
                <h2>مشاريعنا</h2>
              </div>
              {projects.length > 4 && (
                <div className="hps-gallery-progress" aria-hidden="true">
                  <span ref={progressCountRef} className="hps-progress-count" dir="ltr">
                    01 / {pad2(projects.length)}
                  </span>
                  <span className="hps-progress-rail">
                    <span ref={progressFillRef} className="hps-progress-fill" />
                  </span>
                </div>
              )}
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

          <div
            ref={trackRef}
            className="hps-track"
            data-hps-expanded={expandedIndex !== null ? "true" : "false"}
            onPointerLeave={handleTrackPointerLeave}
            style={{ "--hps-item-basis": itemBasis } as React.CSSProperties}
          >
            {projects.map((project, index) => {
              const city = cityName(project.citySlug);
              const imgSrc = galleryImageFor(project);
              const altSrc = alternateImageFor(project);
              const elastic = elasticCardStyle(index, expandedIndex, projects.length);
              const isMobileActive = index === mobileActiveIndex;
              return (
                <div
                  key={project.slug}
                  className="hps-item"
                  data-index={index}
                  data-elastic={elastic.state}
                  data-mobile-active={isMobileActive ? "true" : "false"}
                  onPointerEnter={(e) => handleItemPointerEnter(index, e)}
                  onPointerMove={(e) => handleItemPointerMove(index, e)}
                  style={
                    {
                      "--hps-card-w": elastic.width,
                      "--hps-card-left": elastic.left,
                    } as React.CSSProperties
                  }
                >
                  <Link
                    href={projectHref(project)}
                    className="hps-card"
                    data-has-alt={altSrc ? "true" : "false"}
                    aria-label={`${project.title} — ${city}، ${project.category}`}
                    onFocus={() => handleCardFocus(index)}
                    onBlur={handleCardBlur}
                    onClick={() => emitProjectFocus(project)}
                  >
                    <div className="hps-card-media">
                      <Image
                        src={imgSrc}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 84vw, 36vw"
                        className="hps-card-img"
                      />
                      {altSrc && (
                        <Image
                          src={altSrc}
                          alt=""
                          fill
                          loading="eager"
                          sizes="(max-width: 768px) 84vw, 36vw"
                          className="hps-card-img-alt"
                        />
                      )}
                    </div>
                    <div className="hps-card-scrim" aria-hidden="true" />
                    <div className="hps-card-scrim-active" aria-hidden="true" />
                    <div className="hps-card-meta">
                      <div className="hps-card-top">
                        <span className="hps-card-num" dir="ltr">
                          {pad2(index + 1)}
                        </span>
                        <span className="hps-card-arrow" aria-hidden="true">
                          <ArrowUpLeft size={18} />
                        </span>
                      </div>
                      <h3 className="hps-card-title">{project.title}</h3>
                      <div className="hps-card-sub">
                        <span className="hps-card-cat">{project.category}</span>
                        <span className="hps-card-dot" aria-hidden="true">
                          ·
                        </span>
                        <span className="hps-card-city">{city}</span>
                      </div>
                      <div className="hps-card-details">
                        <div className="hps-card-details-inner">
                          <p className="hps-card-desc">{project.desc}</p>
                          <span className="hps-card-cue">
                            <span>استكشف المشروع</span>
                            <ArrowUpLeft size={16} aria-hidden="true" />
                          </span>
                        </div>
                      </div>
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
