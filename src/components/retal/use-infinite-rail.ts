"use client";
import { useEffect, type RefObject } from "react";

/**
 * Seamless infinite loop for a horizontally scrolling rail that renders its items 3 times.
 * The rail starts on the middle copy; whenever scrolling gets into the first or last copy it silently
 * jumps by exactly one copy width, so it never reaches an end (drag, arrows, auto-advance, touch).
 * Returns nothing; reads position in a direction-agnostic way (works in RTL where scrollLeft is negative).
 */
export function useInfiniteRail(ref: RefObject<HTMLElement | null>, itemSel: string, count: number) {
  useEffect(() => {
    const el = ref.current; if (!el || count < 1) return;
    let setW = 0, ready = false;
    const measure = () => {
      const items = el.querySelectorAll<HTMLElement>(itemSel);
      if (items.length < count * 2) return false;
      setW = Math.abs(items[count].getBoundingClientRect().left - items[0].getBoundingClientRect().left);
      return setW > 0;
    };
    const dir = () => (getComputedStyle(el).direction === "rtl" ? -1 : 1);
    const init = () => {
      if (!measure()) return;
      const snap = el.style.scrollSnapType; el.style.scrollSnapType = "none";
      el.scrollLeft = dir() * setW; ready = true;
      requestAnimationFrame(() => { el.style.scrollSnapType = snap; });
    };
    const onScroll = () => {
      if (!ready) return;
      const pos = Math.abs(el.scrollLeft);
      if (pos < setW * 0.5) el.scrollLeft = dir() * (pos + setW);
      else if (pos > setW * 1.5) el.scrollLeft = dir() * (pos - setW);
    };
    init();
    const ro = new ResizeObserver(() => { const old = setW; if (measure() && old && ready) { const frac = (Math.abs(el.scrollLeft) % old) / old; el.scrollLeft = dir() * (setW + frac * setW); } else if (!ready) init(); });
    ro.observe(el);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", onScroll); };
  }, [ref, itemSel, count]);
}

/** Progress 0..1 inside one copy, from the rail's current scroll position. */
export function railProgress(el: HTMLElement, itemSel: string, count: number) {
  const items = el.querySelectorAll<HTMLElement>(itemSel);
  if (items.length < count * 2) return 0;
  const setW = Math.abs(items[count].getBoundingClientRect().left - items[0].getBoundingClientRect().left) || 1;
  const pos = Math.abs(el.scrollLeft);
  return (((pos - setW) % setW) + setW) % setW / setW;
}
