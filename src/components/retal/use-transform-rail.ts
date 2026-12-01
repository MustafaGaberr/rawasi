"use client";
import { useEffect, useRef, type RefObject } from "react";

/**
 * GPU-driven infinite rail. The track is moved with translate3d only (no scrollLeft, no layout reads per frame).
 * The track renders its items 3 times; the offset wraps by exactly one copy width, so it never has an end.
 * Auto-advance and arrows use an eased tween, drag and wheel use inertia, all in one requestAnimationFrame loop
 * that sleeps when nothing moves. Progress is written straight to the DOM (no React state per frame).
 */
export function useTransformRail(
  view: RefObject<HTMLElement | null>,
  track: RefObject<HTMLElement | null>,
  bar: RefObject<HTMLElement | null>,
  itemSel: string,
  count: number,
  opts: { interval?: number } = {},
) {
  const api = useRef({ advance: (_n: number) => {}, moved: false, pause: (_p: boolean) => {} });
  useEffect(() => {
    const v = view.current, t = track.current; if (!v || !t || count < 1) return;
    const rtl = getComputedStyle(v).direction === "rtl";
    const sgn = rtl ? 1 : -1; // advancing moves content toward the end of the flow
    let setW = 0, stepW = 0, o = 0; // o in [0,setW): distance advanced inside one copy
    let tween: { from: number; to: number; t0: number; dur: number } | null = null;
    let vel = 0, dragging = false, raf = 0, last = 0, paused = false, lastX = 0, lastT = 0, travelled = 0;
    const measure = () => {
      const it = t.querySelectorAll<HTMLElement>(itemSel);
      if (it.length < count * 2) return;
      setW = Math.abs(it[count].offsetLeft - it[0].offsetLeft);
      stepW = setW / count;
    };
    const paint = () => {
      const wrapped = ((o % setW) + setW) % setW;
      o = wrapped;
      t.style.transform = `translate3d(${sgn * (setW + wrapped)}px,0,0)`;
      const b = bar.current; if (b) b.style.transform = `translate3d(${(rtl ? -1 : 1) * (wrapped / setW) * 354.5}%,0,0)`;
    };
    const ease = (x: number) => 1 - Math.pow(1 - x, 4);
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(48, now - (last || now)); last = now;
      let moving = false;
      if (tween) {
        const k = Math.min(1, (now - tween.t0) / tween.dur);
        o = tween.from + (tween.to - tween.from) * ease(k);
        if (k >= 1) tween = null; else moving = true;
      } else if (!dragging && Math.abs(vel) > 0.02) {
        o += vel * dt; vel *= Math.pow(0.0035, dt / 1000); moving = true;
      }
      paint();
      if (moving || dragging) raf = requestAnimationFrame(frame); else last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const advance = (n: number) => {
      const base = tween ? tween.to : o;
      tween = { from: o, to: base + n * stepW, t0: performance.now(), dur: 900 };
      vel = 0; kick();
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true; tween = null; vel = 0; travelled = 0; api.current.moved = false;
      lastX = e.clientX; lastT = performance.now(); v.classList.add("is-drag");
      v.setPointerCapture?.(e.pointerId); kick();
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, now = performance.now(), dtm = Math.max(1, now - lastT);
      lastX = e.clientX; lastT = now; travelled += Math.abs(dx);
      if (travelled > 5) api.current.moved = true;
      o += dx * sgn;
      vel = 0.8 * vel + 0.2 * ((dx * sgn) / dtm);
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return; dragging = false; v.classList.remove("is-drag");
      try { v.releasePointerCapture?.(e.pointerId); } catch {}
      kick();
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); tween = null; o -= e.deltaX * sgn; vel = 0; kick();
    };
    measure(); paint();
    const ro = new ResizeObserver(() => { const f = setW ? o / setW : 0; measure(); o = f * setW; paint(); });
    ro.observe(t);
    v.addEventListener("pointerdown", down); v.addEventListener("pointermove", move);
    v.addEventListener("pointerup", up); v.addEventListener("pointercancel", up);
    v.addEventListener("wheel", wheel, { passive: false });
    api.current.advance = advance; api.current.pause = (p) => { paused = p; };
    let timer: ReturnType<typeof setInterval> | undefined;
    if (opts.interval && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = setInterval(() => { if (!paused && !dragging && !document.hidden) advance(1); }, opts.interval);
    }
    return () => {
      ro.disconnect(); if (timer) clearInterval(timer); cancelAnimationFrame(raf);
      v.removeEventListener("pointerdown", down); v.removeEventListener("pointermove", move);
      v.removeEventListener("pointerup", up); v.removeEventListener("pointercancel", up);
      v.removeEventListener("wheel", wheel);
    };
  }, [view, track, bar, itemSel, count, opts.interval]);
  return api;
}
