"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, Map } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projectHref, type City, type Project } from "@/lib/projects";
import { dispatchProjectFocus } from "@/lib/project-events";

/**
 * Unified Homepage Hero -> Projects Gallery Stage (Stages 03, 04 & 05).
 *
 * Timeline contract (desktop pinned ScrollTrigger, single owner on `.hps-stage`):
 *   - Phase 1 (0.00 -> 0.42): Hero contraction reveal into settled flat gallery.
 *       Plan A (default): Codrops Demo 4 symmetrical horizontal clip contraction into a
 *         20% central strip (t=0.22..0.26) while project panels glide in edge-to-edge
 *         from both sides, then the center strip closes cleanly to 0% by t=0.42.
 *       Plan B (?reveal=b): Codrops Demo 1 vertical clip split contraction into the exact
 *         same settled flat gallery at t=0.42.
 *   - Phase 2 (0.42 -> 1.00): Stage 04 curved horizontal scroll ("phase2-start" -> "phase2-end").
 *       Eases smoothly from the flat t=0.42 handoff into a shallow concave smile arc on
 *       `.hps-track` (x) and `.hps-item` (x spacing, y lift, inward rotation, framing scale),
 *       sweeping RTL projects 01 -> N through viewport center.
 *   - Stage 05 Elastic Interaction (on `.hps-card` inside fixed-box `.hps-item`):
 *       Absolute-positioned `.hps-card` widens smoothly while immediate neighbors compress
 *       without ever mutating `.hps-item` layout width (preserving ResizeObserver & pin math).
 *       Includes scroll-pointer guard, verified alternate-image crossfade, rich Arabic overlay
 *       reveal, mobile snap-rail active tracking, and `rawasi:project-focus` city sync.
 */

const PHASE1_END = 0.42;
const PHASE1_SETTLED_PROGRESS = 0.42;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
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

type GalleryGeometry = {
  vw: number;
  vh: number;
  centers: number[];
  startX: number;
  endX: number;
  baseScale: number;
  arcLift: number;
  spacingPull: number;
};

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
    };
  }, []);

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

        const phase2Enabled = items.length > 1;
        const pinPercent = phase2Enabled
          ? Math.min(320, Math.max(260, 170 + items.length * 32))
          : 115;

        // RTL visual order: first half of visible columns sit on the right; remaining on the left.
        const mid = Math.ceil(Math.min(items.length, 4) / 2);
        const rightItems = items.slice(0, mid);
        const leftItems = items.slice(mid);

        // Initial inert states for keyboard / AT safety
        heroOverlay.inert = false;
        galleryBar.inert = true;

        const measureGeometry = (): GalleryGeometry => {
          const vw = stage.clientWidth || window.innerWidth;
          const vh = stage.clientHeight || window.innerHeight;
          // offsetLeft / offsetWidth are untransformed layout coordinates (safe under active GSAP transforms)
          const centers = items.map((el) => el.offsetLeft + el.offsetWidth / 2);
          const firstCenter = centers[0] ?? vw / 2;
          const lastCenter = centers[centers.length - 1] ?? vw / 2;

          // Keep card tops comfortably below .hps-gallery-bar (~158px) even at outer arc lift
          const baseScale = clamp((vh - 204) / vh, 0.7, 0.775);
          const arcLift = Math.min(38, vh * 0.04);

          // Gentle inward pull when scaled so neighboring cards keep a refined ~36-44px architectural gap
          const itemW = items[0]?.offsetWidth ?? vw / Math.min(items.length, 4);
          const rawGap = itemW * (1 - baseScale);
          const targetGap = clamp(vw * 0.026, 26, 40);
          const spacingPull = Math.max(0, rawGap - targetGap);

          // Effective resting centers after spacingPull is applied around the group midpoint
          const midIdx = (items.length - 1) / 2;
          const firstShifted = firstCenter - midIdx * spacingPull;
          const lastShifted = lastCenter + midIdx * spacingPull;

          // Start framing project 01 prominently near center-right (0.58vw) and finish project N near center-left (0.42vw)
          const startAnchor = items.length === 2 ? vw * 0.56 : vw * 0.58;
          const endAnchor = items.length === 2 ? vw * 0.44 : vw * 0.42;
          const startX = startAnchor - firstShifted;
          const endX = endAnchor - lastShifted;

          return {
            vw,
            vh,
            centers,
            startX,
            endX,
            baseScale,
            arcLift,
            spacingPull,
          };
        };

        let geo = measureGeometry();
        let lastActiveIndex = -1;
        let lastCurvedState = false;
        let lastAppliedP2 = -1;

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

        const applyPhase2 = (p2Raw: number, force = false) => {
          const p2 = clamp(p2Raw, 0, 1);

          if (!phase2Enabled) {
            return;
          }
          if (!force && p2 === 0 && lastAppliedP2 === 0) {
            return;
          }
          lastAppliedP2 = p2;

          const isCurved = p2 > 0.004;
          if (isCurved !== lastCurvedState) {
            track.dataset.hpsCurved = isCurved ? "true" : "false";
            lastCurvedState = isCurved;
          }

          if (!isCurved) {
            gsap.set(track, { x: 0 });
            for (let i = 0; i < items.length; i++) {
              gsap.set(items[i], {
                x: 0,
                y: 0,
                rotation: 0,
                scale: 1,
                transformOrigin: "50% 94%",
              });
            }
            updateProgressUI(0, 0);
            return;
          }

          // Smooth blend from flat Stage 03 handoff (p2=0) into concave arc (p2>=0.16)
          const curveBlend = smoothstep(0, 0.16, p2);

          // Early ease (p2: 0 -> 0.14) glides project 01 into the focal zone;
          // main travel (p2: 0.14 -> 0.98) moves track rightward (+x) sweeping 01 -> N through center
          const introBlend = smoothstep(0, 0.14, p2);
          const travelProgress = clamp((p2 - 0.14) / 0.84, 0, 1);
          const trackX = geo.startX * introBlend + (geo.endX - geo.startX) * travelProgress;

          gsap.set(track, { x: trackX });

          const halfVw = geo.vw / 2;
          const normDenom = Math.max(geo.vw * 0.52, 1);
          const midIdx = (items.length - 1) / 2;

          let closestIndex = 0;
          let closestDist = Infinity;

          for (let i = 0; i < items.length; i++) {
            // In RTL, lower index sits further right; pulling toward midpoint reduces excess gap when scaled
            const itemOffsetX = (i - midIdx) * geo.spacingPull * curveBlend;
            const visualCenterX = geo.centers[i] + trackX + itemOffsetX;
            const distFromCenter = visualCenterX - halfVw;
            const absDist = Math.abs(distFromCenter);

            if (absDist < closestDist) {
              closestDist = absDist;
              closestIndex = i;
            }

            const d = clamp(distFromCenter / normDenom, -1.6, 1.6);
            const absD = Math.abs(d);

            // Shallow concave smile arc: center card sits lowest & upright; outer cards lift & tilt inward
            const yOffset = -Math.pow(Math.min(absD, 1.15), 1.65) * geo.arcLift * curveBlend;
            const rot = d * -4.2 * curveBlend;
            const focusScale = 1 - Math.min(absD, 1.35) * 0.055 * curveBlend;
            const frameScale = 1 - (1 - geo.baseScale) * curveBlend;
            const scale = frameScale * focusScale;

            gsap.set(items[i], {
              x: itemOffsetX,
              y: yOffset,
              rotation: rot,
              scale,
              transformOrigin: "50% 94%",
            });
          }

          updateProgressUI(closestIndex, p2);
        };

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

        const phase2Proxy = { p: 0 };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: `+=${pinPercent}%`,
            pin: true,
            scrub: 0.55,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              syncInteractivity(self.progress);
              if (Math.abs(self.progress - lastScrollProgressRef.current) > 0.0015) {
                lastScrollProgressRef.current = self.progress;
                pointerMovedAfterScrollRef.current = false;
                if (expandedSourceRef.current === "pointer") {
                  expandedSourceRef.current = null;
                  setExpandedIndex(null);
                }
              }
            },
            onRefresh: (self) => {
              geo = measureGeometry();
              syncInteractivity(self.progress);
              if (phase2Enabled) {
                applyPhase2(phase2Proxy.p, true);
              }
            },
          },
        });

        triggerRef.current = tl.scrollTrigger ?? null;

        if (revealPlan === "a") {
          // Plan A (Codrops Demo 4 principle):
          // Symmetrical horizontal clip contraction to 20% central strip while side project
          // panels glide in edge-locked with zero blank gap, then center strip closes cleanly
          // to 0% so all real Rawasi projects settle edge-to-edge.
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
          // 0.26 -> 0.40: Close temporary center brand strip cleanly to 0%; real projects settle edge-to-edge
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
          // settled gallery row at t=0.42.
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

        // Phase 2 (0.42 -> 1.00): Stage 04 concave curved horizontal scroll synced with scrub
        tl.addLabel("phase2-start", PHASE1_END);
        if (phase2Enabled) {
          tl.to(
            phase2Proxy,
            {
              p: 1,
              duration: 1 - PHASE1_END,
              ease: "none",
              onUpdate: () => applyPhase2(phase2Proxy.p),
            },
            PHASE1_END
          );
        }
        tl.addLabel("phase2-end", phase2Enabled ? 1.0 : PHASE1_END);

        // Initialize Phase 2 resting state cleanly
        applyPhase2(0, true);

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
              geo = measureGeometry();
              ScrollTrigger.refresh();
            });
          });
          resizeObserver.observe(stage);
        }

        // If the page loaded with #portfolio hash, jump cleanly to the settled gallery row
        if (window.location.hash === "#portfolio" && tl.scrollTrigger) {
          const st = tl.scrollTrigger;
          const targetY = st.start + (st.end - st.start) * PHASE1_SETTLED_PROGRESS;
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
  }, [projects.length]);

  function handleJumpToPortfolio(e: React.MouseEvent<HTMLAnchorElement>) {
    const st = triggerRef.current;
    if (!st) return;
    e.preventDefault();
    const targetY = st.start + (st.end - st.start) * PHASE1_SETTLED_PROGRESS;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }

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

        {/* Layer 3: Real Project Full-Height Gallery (Stage 04 curved scroll & Stage 05 ready) */}
        <div id="portfolio" className="hps-gallery">
          <div ref={galleryBarRef} className="hps-gallery-bar">
            <div className="hps-gallery-bar-inner">
              <div className="hps-gallery-title">
                <span className="hps-gallery-kicker">جدة، الرياض، القصيم</span>
                <h2>مشاريعنا</h2>
              </div>
              {projects.length > 1 && (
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
