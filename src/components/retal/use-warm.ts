"use client";
import { useEffect, useState } from "react";

declare global { interface Window { __rtWarm?: boolean } }

/**
 * True once the globe has drawn its first frame (or after 12 s at most).
 * Below-the-fold images wait for this so the globe code and texture get the bandwidth first on slow networks.
 */
export function useWarm() {
  const [w, setW] = useState(false);
  useEffect(() => {
    if (window.__rtWarm) { setW(true); return; }
    const go = () => { window.__rtWarm = true; setW(true); };
    const t = setTimeout(go, 12000);
    window.addEventListener("rt-globe-ready", go, { once: true });
    return () => { clearTimeout(t); window.removeEventListener("rt-globe-ready", go); };
  }, []);
  return w;
}
