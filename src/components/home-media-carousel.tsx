"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, ChevronLeft, ChevronRight } from "lucide-react";
import type { MediaRecord } from "@/lib/content";

const AUTOPLAY_MS = 3000;

type Props = {
  items: MediaRecord[];
};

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

function getSlotHeightPct(dist: number): number {
  if (dist === 0) return 100;
  if (dist === 1) return 78;
  if (dist === 2) return 60;
  if (dist === 3) return 48;
  return 42;
}

function getSlotFlexGrow(dist: number, count: number): number {
  if (count <= 1) return 1;
  if (dist === 0) return 5.4;
  if (dist === 1) return 1.15;
  if (dist === 2) return 0.82;
  if (dist === 3) return 0.64;
  return 0.56;
}

export function HomeMediaCarousel({ items }: Props) {
  const entries = items.slice(0, 5);
  const count = entries.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const pointerStartRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const didDragRef = useRef(false);
  const remainingRef = useRef<number>(AUTOPLAY_MS);
  const timerStartRef = useRef<number>(0);

  const safeIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;
  const isPaused = isHovered || isFocused || isHidden || reducedMotion;

  const resetAutoplayClock = useCallback(() => {
    remainingRef.current = AUTOPLAY_MS;
    timerStartRef.current = Date.now();
  }, []);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setDirection("prev");
    setActiveIndex((prev) => (prev - 1 + count) % count);
    resetAutoplayClock();
  }, [count, resetAutoplayClock]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setDirection("next");
    setActiveIndex((prev) => (prev + 1) % count);
    resetAutoplayClock();
  }, [count, resetAutoplayClock]);

  const selectIndex = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= count) return;
      if (idx !== safeIndex) {
        const forwardDist = (idx - safeIndex + count) % count;
        const backwardDist = (safeIndex - idx + count) % count;
        setDirection(forwardDist <= backwardDist ? "next" : "prev");
      }
      setActiveIndex(idx);
      resetAutoplayClock();
    },
    [count, safeIndex, resetAutoplayClock]
  );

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
    resetAutoplayClock();
  }, [safeIndex, resetAutoplayClock]);

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const wait = Math.max(80, remainingRef.current);
    timerStartRef.current = Date.now();
    const timer = window.setTimeout(() => {
      remainingRef.current = AUTOPLAY_MS;
      setDirection("next");
      setActiveIndex((prev) => (prev + 1) % count);
    }, wait);
    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - timerStartRef.current;
      remainingRef.current = Math.max(0, wait - elapsed);
    };
  }, [count, safeIndex, isPaused]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (count <= 1) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Home") {
        e.preventDefault();
        selectIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        selectIndex(count - 1);
      }
    },
    [count, goNext, goPrev, selectIndex]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (count <= 1) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      didDragRef.current = false;
      pointerStartRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    },
    [count]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const start = pointerStartRef.current;
      pointerStartRef.current = null;
      if (!start || start.id !== e.pointerId) return;

      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        didDragRef.current = true;
        // In RTL, dragging right reveals the next item (positioned to the left); dragging left reveals previous.
        if (dx > 0) {
          goNext();
        } else {
          goPrev();
        }
      }
    },
    [goNext, goPrev]
  );

  const handlePointerCancel = useCallback(() => {
    pointerStartRef.current = null;
  }, []);

  const handleClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = false;
    }
  }, []);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsFocused(false);
    }
  }, []);

  if (count === 0) return null;

  const activeItem = entries[safeIndex];
  const activeExcerpt = cleanCarouselExcerpt(activeItem.summary);

  // Circular symmetric offsets so the active card (offset === 0) is ALWAYS dead-center.
  // For 5 items: [-2, -1, 0, 1, 2].
  const halfBefore = Math.floor((count - 1) / 2);
  const slotOffsets = Array.from({ length: count }, (_, i) => i - halfBefore);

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
          className="hmc-region"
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
        >
          {/* Desktop Connected Carousel (>= 960px) — active card permanently centered */}
          <div
            className="hmc-desktop"
            data-count={count}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onClickCapture={handleClickCapture}
          >
            {slotOffsets.map((offset, slotPos) => {
              const itemIndex = (safeIndex + offset + count) % count;
              const item = entries[itemIndex];
              const isActive = offset === 0;
              const dist = Math.abs(offset);
              const heightPct = getSlotHeightPct(dist);
              const flexGrow = getSlotFlexGrow(dist, count);
              const excerpt = cleanCarouselExcerpt(item.summary);

              const nextBridgeHeight =
                slotPos < count - 1
                  ? Math.max(
                      Math.min(
                        heightPct,
                        getSlotHeightPct(Math.abs(slotOffsets[slotPos + 1]))
                      ) - 12,
                      26
                    )
                  : 0;

              return (
                <Fragment key={`slot-${offset}`}>
                  <div
                    className="hmc-slot"
                    data-active={isActive ? "true" : "false"}
                    data-dist={dist}
                    style={{
                      flexGrow,
                      height: `${heightPct}%`,
                    }}
                  >
                    {isActive ? (
                      <article
                        key={item.id}
                        className="hmc-card hmc-card-active"
                        data-dir={direction}
                        aria-current="true"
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
                              اقرأ المزيد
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
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="(max-width: 1199px) 36vw, 420px"
                            className="hmc-img"
                          />
                        </Link>
                      </article>
                    ) : (
                      <button
                        type="button"
                        className="hmc-card hmc-card-preview"
                        onClick={() => selectIndex(itemIndex)}
                        aria-label={`عرض الخبر ${itemIndex + 1}: ${item.title}`}
                      >
                        <span className="hmc-preview-media">
                          <Image
                            src={item.image}
                            alt=""
                            fill
                            sizes="220px"
                            className="hmc-img"
                          />
                          <span className="hmc-preview-scrim" aria-hidden="true" />
                        </span>
                        <span className="hmc-preview-num" dir="ltr">
                          {formatIndex(itemIndex + 1)}
                        </span>
                        {dist === 1 && (
                          <span className="hmc-preview-title">{item.title}</span>
                        )}
                      </button>
                    )}
                  </div>

                  {slotPos < count - 1 && (
                    <div
                      className="hmc-bridge"
                      style={{ height: `${nextBridgeHeight}%` }}
                      aria-hidden="true"
                    >
                      <svg
                        className="hmc-bridge-svg"
                        viewBox="0 0 26 200"
                        preserveAspectRatio="none"
                        focusable="false"
                      >
                        <path
                          className="hmc-bridge-fill"
                          d="M 0 0 Q 13 22 26 0 L 26 200 Q 13 178 0 200 Z"
                        />
                        <path
                          className="hmc-bridge-stroke"
                          d="M 0 0.5 Q 13 22.5 26 0.5"
                          fill="none"
                          vectorEffect="non-scaling-stroke"
                        />
                        <path
                          className="hmc-bridge-stroke"
                          d="M 0 199.5 Q 13 177.5 26 199.5"
                          fill="none"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                    </div>
                  )}
                </Fragment>
              );
            })}
          </div>

          {/* Mobile Stacked Active Card + Compact Thumbnail Strip (<= 959px) */}
          <div
            className="hmc-mobile"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onClickCapture={handleClickCapture}
          >
            <article
              key={activeItem.id}
              className="hmc-mobile-card"
              data-dir={direction}
              aria-current="true"
            >
              <Link
                href={activeItem.href}
                className="hmc-mobile-media"
                aria-label={`اقرأ خبر: ${activeItem.title}`}
                tabIndex={-1}
              >
                <Image
                  src={activeItem.image}
                  alt={activeItem.title}
                  fill
                  sizes="(max-width: 959px) 100vw, 480px"
                  className="hmc-img"
                />
              </Link>
              <div className="hmc-mobile-body">
                <div className="hmc-meta">
                  <span className="hmc-pill">{activeItem.category}</span>
                  <span className="hmc-date">{activeItem.reading}</span>
                </div>
                <h3 className="hmc-title">{activeItem.title}</h3>
                <p className="hmc-excerpt">{activeExcerpt}</p>
                <div className="hmc-actions">
                  <Link href={activeItem.href} className="hmc-read-link">
                    اقرأ المزيد
                    <ArrowUpLeft size={18} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            {count > 1 && (
              <div className="hmc-mobile-strip" role="group" aria-label="اختيار خبر">
                {entries.map((item, idx) => {
                  const selected = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="hmc-thumb"
                      data-active={selected ? "true" : "false"}
                      aria-current={selected ? "true" : undefined}
                      aria-label={`عرض الخبر ${idx + 1}: ${item.title}`}
                      onClick={() => selectIndex(idx)}
                    >
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="96px"
                        className="hmc-img"
                      />
                      <span className="hmc-thumb-scrim" aria-hidden="true" />
                      <span className="hmc-thumb-num" dir="ltr">
                        {formatIndex(idx + 1)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Synchronized Controls, Progress Indicator & Tabular Counter */}
          {count > 1 && (
            <div className="hmc-controls">
              <div className="hmc-nav-group">
                <button
                  type="button"
                  className="hmc-nav-btn"
                  onClick={goPrev}
                  aria-label="الخبر السابق"
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="hmc-nav-btn"
                  onClick={goNext}
                  aria-label="الخبر التالي"
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
              </div>

              <div className="hmc-progress" role="group" aria-label="مؤشر الأخبار">
                {entries.map((item, idx) => {
                  const selected = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="hmc-dot-btn"
                      data-active={selected ? "true" : "false"}
                      aria-current={selected ? "true" : undefined}
                      aria-label={`الانتقال إلى الخبر ${idx + 1}: ${item.title}`}
                      onClick={() => selectIndex(idx)}
                    >
                      <span className="hmc-dot-bar" aria-hidden="true">
                        {selected && (
                          <span
                            key={`fill-${safeIndex}`}
                            className="hmc-dot-fill"
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="hmc-counter" dir="ltr" aria-live="off">
                <span className="hmc-counter-current">
                  {formatIndex(safeIndex + 1)}
                </span>
                <span className="hmc-counter-sep">/</span>
                <span className="hmc-counter-total">{formatIndex(count)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
