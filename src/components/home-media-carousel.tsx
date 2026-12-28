"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpLeft, ChevronLeft, ChevronRight } from "lucide-react";
import type { MediaRecord } from "@/lib/content";

type Props = {
  items: MediaRecord[];
  autoPlayInterval?: number;
  pauseOnHover?: boolean;
};

type ScreenTier = "mobile" | "tablet" | "desktop";

const VISIBLE_OFFSETS = [-4, -3, -2, -1, 0, 1, 2, 3, 4] as const;

const TRANSITION_SPRING = {
  type: "spring",
  stiffness: 220,
  damping: 26,
  mass: 0.75,
} as const;

function cleanCarouselExcerpt(raw: string): string {
  return raw
    .replace(/@[A-Za-z0-9_]+/g, "")
    .replace(/#([^\s]+)/g, (_, tag: string) => tag.replace(/_/g, " "))
    .replace(/ريال\s+ملهمة/g, "ريال، ملهمة")
    .replace(/\s*\.\.+\s*$/g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

function formatIndex(n: number): string {
  return String(n).padStart(2, "0");
}

export function HomeMediaCarousel({
  items,
  autoPlayInterval = 3000,
  pauseOnHover = true,
}: Props) {
  const entries = items.slice(0, 5);
  const total = entries.length;

  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const elapsedRef = useRef<number>(0);
  const pointerStartRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const didDragRef = useRef(false);

  const [page, setPage] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [isHidden, setIsHidden] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [tier, setTier] = useState<ScreenTier>("desktop");
  const [viewportWidth, setViewportWidth] = useState<number>(1240);

  const activeIndex = total > 0 ? ((page % total) + total) % total : 0;
  const isPaused =
    (pauseOnHover && isHovered) || isFocused || isHidden || reducedMotion;

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setViewportWidth(width);

      if (width < 768) {
        setTier("mobile");
      } else if (width < 1120) {
        setTier("tablet");
      } else {
        setTier("desktop");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (total <= 1 || isPaused) {
      lastTimeRef.current = null;
      return;
    }

    const step = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }

      const delta = Math.min(timestamp - lastTimeRef.current, 64);
      lastTimeRef.current = timestamp;
      elapsedRef.current += delta;

      if (elapsedRef.current >= autoPlayInterval) {
        elapsedRef.current = 0;
        lastTimeRef.current = null;
        setProgress(0);
        setPage((curr) => curr + 1);
        return;
      }

      setProgress(Math.min((elapsedRef.current / autoPlayInterval) * 100, 100));
      animationFrameRef.current = requestAnimationFrame(step);
    };

    animationFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      lastTimeRef.current = null;
    };
  }, [page, total, isPaused, autoPlayInterval]);

  const resetProgress = useCallback(() => {
    elapsedRef.current = 0;
    lastTimeRef.current = null;
    setProgress(0);
  }, []);

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    resetProgress();
    setPage((curr) => curr - 1);
  }, [total, resetProgress]);

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    resetProgress();
    setPage((curr) => curr + 1);
  }, [total, resetProgress]);

  const handleSelectTab = useCallback(
    (targetIdx: number) => {
      if (total <= 1) return;
      let diff = targetIdx - activeIndex;
      if (diff > total / 2) {
        diff -= total;
      } else if (diff < -total / 2) {
        diff += total;
      }
      resetProgress();
      if (diff !== 0) {
        setPage((curr) => curr + diff);
      }
    },
    [total, activeIndex, resetProgress]
  );

  const handleSelectOffset = useCallback(
    (offset: number) => {
      if (offset === 0 || total <= 1) return;
      resetProgress();
      setPage((curr) => curr + offset);
    },
    [total, resetProgress]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (total <= 1) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        handlePrev();
      } else if (event.key === "Home") {
        event.preventDefault();
        handleSelectTab(0);
      } else if (event.key === "End") {
        event.preventDefault();
        handleSelectTab(total - 1);
      }
    },
    [total, handleNext, handlePrev, handleSelectTab]
  );

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (total <= 1) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      didDragRef.current = false;
      pointerStartRef.current = {
        x: event.clientX,
        y: event.clientY,
        id: event.pointerId,
      };
    },
    [total]
  );

  const handlePointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const start = pointerStartRef.current;
      pointerStartRef.current = null;
      if (!start || start.id !== event.pointerId) return;

      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        didDragRef.current = true;
        if (dx > 0) {
          handleNext();
        } else {
          handlePrev();
        }
      }
    },
    [handleNext, handlePrev]
  );

  const handlePointerCancel = useCallback(() => {
    pointerStartRef.current = null;
  }, []);

  const handleClickCapture = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      event.preventDefault();
      event.stopPropagation();
      didDragRef.current = false;
    }
  }, []);

  const handleBlur = useCallback((event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocused(false);
    }
  }, []);

  if (total === 0) return null;

  const activeDimensions = {
    desktop: { width: 762, height: 472 },
    tablet: { width: 560, height: 430 },
    mobile: { width: Math.max(264, Math.min(340, viewportWidth - 68)), height: 458 },
  }[tier];

  const cardTransition = reducedMotion ? { duration: 0 } : TRANSITION_SPRING;

  return (
    <section className="home-media" aria-labelledby="home-media-title">
      <div className="frame">
        <div className="spread-head home-media-head">
          <div>
            <p className="kicker">المركز الإعلامي</p>
            <h2 id="home-media-title">أخبار رواسي</h2>
          </div>
          <Link className="line-link" href="/ar/media">
            المركز الإعلامي <ArrowUpLeft size={19} aria-hidden="true" />
          </Link>
        </div>

        <div
          ref={containerRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="أحدث أخبار رواسي"
          tabIndex={0}
          data-paused={isPaused ? "true" : "false"}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          className="hmc-shell"
        >
          {/* LTR coordinate frame so exact spring x/y geometry matches @arunachalam/connected-carousel identically inside RTL */}
          <div
            id="carousel-view-panel"
            role="tabpanel"
            aria-live="off"
            dir="ltr"
            className="hmc-stage"
            style={{ height: activeDimensions.height }}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onClickCapture={handleClickCapture}
          >
            {VISIBLE_OFFSETS.map((offset) => {
              const virtualIndex = page + offset;
              const itemIndex = ((virtualIndex % total) + total) % total;
              const item = entries[itemIndex];
              const isActive = offset === 0;
              const excerpt = cleanCarouselExcerpt(item.summary);

              const getVariant = () => {
                if (tier === "mobile") {
                  const activeW = activeDimensions.width;
                  const activeH = activeDimensions.height;
                  const gap = 16;
                  const peekW = 54;
                  const peekH = 382;

                  if (offset === 0) {
                    return {
                      x: -activeW / 2,
                      y: -activeH / 2,
                      width: activeW,
                      height: activeH,
                      opacity: 1,
                      zIndex: 4,
                      pointerEvents: "auto" as const,
                    };
                  }

                  if (offset === -1) {
                    return {
                      x: -activeW / 2 - gap - peekW,
                      y: -peekH / 2,
                      width: peekW,
                      height: peekH,
                      opacity: 1,
                      zIndex: 10,
                      pointerEvents: "auto" as const,
                    };
                  }

                  if (offset === 1) {
                    return {
                      x: activeW / 2 + gap,
                      y: -peekH / 2,
                      width: peekW,
                      height: peekH,
                      opacity: 1,
                      zIndex: 10,
                      pointerEvents: "auto" as const,
                    };
                  }

                  return {
                    x: offset < 0 ? -activeW / 2 - 210 : activeW / 2 + 210,
                    y: -peekH / 2,
                    width: peekW,
                    height: peekH,
                    opacity: 0,
                    zIndex: 1,
                    pointerEvents: "none" as const,
                  };
                }

                if (tier === "tablet") {
                  const activeW = 560;
                  const activeH = 430;
                  const gap = 18;
                  const sideW = 100;
                  const sideH = 328;

                  if (offset === 0) {
                    return {
                      x: -activeW / 2,
                      y: -activeH / 2,
                      width: activeW,
                      height: activeH,
                      opacity: 1,
                      zIndex: 4,
                      pointerEvents: "auto" as const,
                    };
                  }

                  if (offset === -1) {
                    return {
                      x: -activeW / 2 - gap - sideW,
                      y: -sideH / 2,
                      width: sideW,
                      height: sideH,
                      opacity: 1,
                      zIndex: 10,
                      pointerEvents: "auto" as const,
                    };
                  }

                  if (offset === 1) {
                    return {
                      x: activeW / 2 + gap,
                      y: -sideH / 2,
                      width: sideW,
                      height: sideH,
                      opacity: 1,
                      zIndex: 10,
                      pointerEvents: "auto" as const,
                    };
                  }

                  return {
                    x: offset < 0 ? -activeW / 2 - 240 : activeW / 2 + 240,
                    y: -sideH / 2,
                    width: 74,
                    height: 205,
                    opacity: 0,
                    zIndex: 1,
                    pointerEvents: "none" as const,
                  };
                }

                switch (offset) {
                  case 0:
                    return {
                      x: -381,
                      y: -236,
                      width: 762,
                      height: 472,
                      opacity: 1,
                      zIndex: 4,
                      pointerEvents: "auto" as const,
                    };
                  case -1:
                    return {
                      x: -506,
                      y: -164,
                      width: 105,
                      height: 328,
                      opacity: 1,
                      zIndex: 10,
                      pointerEvents: "auto" as const,
                    };
                  case 1:
                    return {
                      x: 401,
                      y: -164,
                      width: 105,
                      height: 328,
                      opacity: 1,
                      zIndex: 10,
                      pointerEvents: "auto" as const,
                    };
                  case -2:
                    return {
                      x: -596,
                      y: -99,
                      width: 74,
                      height: 198,
                      opacity: 1,
                      zIndex: 10,
                      pointerEvents: "auto" as const,
                    };
                  case 2:
                    return {
                      x: 522,
                      y: -99,
                      width: 74,
                      height: 198,
                      opacity: 1,
                      zIndex: 10,
                      pointerEvents: "auto" as const,
                    };
                  case -3:
                    return {
                      x: -720,
                      y: -99,
                      width: 74,
                      height: 198,
                      opacity: 0,
                      zIndex: 1,
                      pointerEvents: "none" as const,
                    };
                  case 3:
                    return {
                      x: 646,
                      y: -99,
                      width: 74,
                      height: 198,
                      opacity: 0,
                      zIndex: 1,
                      pointerEvents: "none" as const,
                    };
                  default:
                    return {
                      x: offset < 0 ? -860 : 860,
                      y: -99,
                      width: 74,
                      height: 198,
                      opacity: 0,
                      zIndex: 1,
                      pointerEvents: "none" as const,
                    };
                }
              };

              return (
                <motion.div
                  key={virtualIndex}
                  data-offset={offset}
                  data-active={isActive ? "true" : "false"}
                  initial={false}
                  animate={getVariant()}
                  transition={cardTransition}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    willChange: "transform",
                  }}
                  className="hmc-motion-card"
                >
                  {/* Organic concave SVG bridge connectors */}
                  {offset === -1 && (
                    <div aria-hidden="true" className="hmc-connector hmc-connector-right">
                      <svg viewBox="0 0 20 37.3338" preserveAspectRatio="none">
                        <path d="M0 0C0 0 1.2422 13.5759 10 13.5759C18.7578 13.5759 20 0 20 0V37.3338C20 37.3338 18.7578 23.7578 10 23.7578C1.2422 23.7578 0 37.3338 0 37.3338V0Z" />
                      </svg>
                    </div>
                  )}

                  {offset === 1 && (
                    <div aria-hidden="true" className="hmc-connector hmc-connector-left">
                      <svg viewBox="0 0 20 37.3338" preserveAspectRatio="none">
                        <path d="M0 0C0 0 1.2422 13.5759 10 13.5759C18.7578 13.5759 20 0 20 0V37.3338C20 37.3338 18.7578 23.7578 10 23.7578C1.2422 23.7578 0 37.3338 0 37.3338V0Z" />
                      </svg>
                    </div>
                  )}

                  {offset === -2 && tier === "desktop" && (
                    <div aria-hidden="true" className="hmc-connector-sm hmc-connector-right">
                      <svg viewBox="0 0 16 28" preserveAspectRatio="none">
                        <path d="M0 0C0 0 0.993759 10.1818 8 10.1818C15.0062 10.1818 16 0 16 0V28C16 28 15.0062 17.8182 8 17.8182C0.993759 17.8182 0 28 0 28V0Z" />
                      </svg>
                    </div>
                  )}

                  {offset === 2 && tier === "desktop" && (
                    <div aria-hidden="true" className="hmc-connector-sm hmc-connector-left">
                      <svg viewBox="0 0 16 28" preserveAspectRatio="none">
                        <path d="M0 0C0 0 0.993759 10.1818 8 10.1818C15.0062 10.1818 16 0 16 0V28C16 28 15.0062 17.8182 8 17.8182C0.993759 17.8182 0 28 0 28V0Z" />
                      </svg>
                    </div>
                  )}

                  <div className="hmc-card-clip">
                    {/* Collapsed Preview Image Layer */}
                    <motion.div
                      initial={false}
                      animate={{ opacity: isActive ? 0 : 1 }}
                      transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
                      className="hmc-preview-layer"
                      style={{ pointerEvents: isActive ? "none" : "auto" }}
                    >
                      <button
                        type="button"
                        className="hmc-preview-btn"
                        onClick={() => handleSelectOffset(offset)}
                        tabIndex={Math.abs(offset) <= (tier === "desktop" ? 2 : 1) ? 0 : -1}
                        aria-hidden={Math.abs(offset) > (tier === "desktop" ? 2 : 1)}
                        aria-label={`عرض الخبر ${itemIndex + 1}: ${item.title}`}
                      >
                        <span className="hmc-preview-frame">
                          <Image
                            alt=""
                            src={item.image}
                            fill
                            draggable={false}
                            sizes="180px"
                            className="hmc-img"
                          />
                          <span className="hmc-preview-scrim" aria-hidden="true" />
                        </span>
                        <span className="hmc-preview-num" dir="ltr">
                          {formatIndex(itemIndex + 1)}
                        </span>
                      </button>
                    </motion.div>

                    {/* Active Expanded Content Layer — slides & morphs into center on spring */}
                    <div
                      className="hmc-active-viewport"
                      style={{
                        width: activeDimensions.width,
                        height: activeDimensions.height,
                      }}
                    >
                      <motion.div
                        initial={false}
                        animate={{
                          opacity: isActive ? 1 : 0,
                          x: isActive ? 0 : offset < 0 ? -822 : 822,
                        }}
                        transition={cardTransition}
                        className="hmc-active-inner"
                        dir="rtl"
                        aria-hidden={!isActive}
                        inert={!isActive ? true : undefined}
                        style={{ pointerEvents: isActive ? "auto" : "none" }}
                      >
                        <div className="hmc-active-body">
                          <div className="hmc-active-copy">
                            <div className="hmc-meta">
                              <span className="hmc-pill">{item.category}</span>
                              <span className="hmc-date">{item.reading}</span>
                            </div>
                            <h3 className="hmc-title">{item.title}</h3>
                            <p className="hmc-excerpt">{excerpt}</p>
                          </div>

                          <div className="hmc-actions">
                            <Link href={item.href} className="hmc-read-link">
                              <span>اقرأ المزيد</span>
                              <ArrowUpLeft size={18} aria-hidden="true" />
                            </Link>
                          </div>
                        </div>

                        <Link
                          href={item.href}
                          className="hmc-active-media"
                          aria-label={`اقرأ خبر: ${item.title}`}
                          tabIndex={-1}
                        >
                          <Image
                            alt={item.title}
                            src={item.image}
                            fill
                            draggable={false}
                            sizes="(max-width: 767px) 320px, (max-width: 1119px) 260px, 340px"
                            className="hmc-img"
                          />
                        </Link>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Synchronized Expanding Progress Tablist & Controls */}
          {total > 1 && (
            <div className="hmc-controls">
              <div className="hmc-nav-group">
                <button
                  type="button"
                  className="hmc-nav-btn"
                  onClick={handlePrev}
                  aria-label="الخبر السابق"
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="hmc-nav-btn"
                  onClick={handleNext}
                  aria-label="الخبر التالي"
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
              </div>

              <div role="tablist" aria-label="أخبار رواسي" className="hmc-tablist">
                {entries.map((item, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      id={`carousel-tab-${idx}`}
                      aria-controls="carousel-view-panel"
                      aria-selected={isSelected}
                      aria-label={`الخبر ${idx + 1}: ${item.title}`}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => handleSelectTab(idx)}
                      className="hmc-tab-btn"
                      data-selected={isSelected ? "true" : "false"}
                    >
                      <span className="hmc-tab-bar" aria-hidden="true">
                        {isSelected && (
                          <span
                            className="hmc-tab-fill"
                            style={{
                              transformOrigin: "100% 50%",
                              transform: reducedMotion
                                ? "scaleX(1)"
                                : `scaleX(${progress / 100})`,
                            }}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="hmc-counter" dir="ltr" aria-live="off">
                <span className="hmc-counter-current">
                  {formatIndex(activeIndex + 1)}
                </span>
                <span className="hmc-counter-sep">/</span>
                <span className="hmc-counter-total">{formatIndex(total)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
