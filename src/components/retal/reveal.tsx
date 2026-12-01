"use client";
import { useEffect, useRef, type ReactNode, type CSSProperties } from "react";

export function Reveal({ children, delay = 0, className = "", as: Tag = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "section" | "h2" | "p" }) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("is-in"); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const style = { "--rt-delay": `${delay}ms` } as CSSProperties;
  const T = Tag as "div";
  return <T ref={ref as React.RefObject<HTMLDivElement>} className={`rt-reveal ${className}`} style={style}>{children}</T>;
}
