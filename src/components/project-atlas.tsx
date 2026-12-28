"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowUpLeft, LocateFixed, X, MapPinned } from "lucide-react";
import { SA_PROV, SA_VIEW, saProject } from "@/lib/sa-geo";
import { projectHref, type Project, type City } from "@/lib/projects";
import {
  RAWASI_PROJECT_FOCUS_EVENT,
  type RawasiProjectFocusDetail,
} from "@/lib/project-events";

import { OrbitalView } from "./orbital-view";
const CityMap = dynamic(() => import("./retal/city-map").then((m) => m.CityMap), { ssr: false });
const { w, h } = SA_VIEW;

type Props = { cities: City[]; projects: Project[] };
export function ProjectAtlas({ cities, projects }: Props) {
  const [active, setActive] = useState(cities[0].slug);
  const [mode, setMode] = useState<"city" | null>(null);
  const visit = useRef<((to: "space" | "country" | "city", city?: City, done?: () => void) => void) | null>(
    null,
  );
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const manualOverrideRef = useRef(false);
  const modeRef = useRef<"city" | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      if (manualOverrideRef.current || modeRef.current === "city") return;
      const lastCity = document.querySelector(".hps")?.getAttribute("data-last-city");
      if (lastCity && cities.some((c) => c.slug === lastCity)) {
        setActive(lastCity);
      }
    });

    const handleProjectFocus = (event: Event) => {
      if (manualOverrideRef.current || modeRef.current === "city") return;
      const detail = (event as CustomEvent<RawasiProjectFocusDetail>).detail;
      if (!detail?.citySlug) return;
      if (cities.some((c) => c.slug === detail.citySlug)) {
        setActive(detail.citySlug);
      }
    };

    window.addEventListener(RAWASI_PROJECT_FOCUS_EVENT, handleProjectFocus);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener(RAWASI_PROJECT_FOCUS_EVENT, handleProjectFocus);
    };
  }, [cities]);

  const city = cities.find((c) => c.slug === active) ?? cities[0];
  const group = projects.filter((p) => p.citySlug === city.slug);
  const [x, y] = saProject(city.lon, city.lat);
  const [px, py] = [(x * 100) / w, (y * 100) / h];
  const region = cities.find((c) => c.slug === hover)?.province ?? city.province;
  function choose(c: City) {
    manualOverrideRef.current = true;
    setActive(c.slug);
    if (document.querySelector(".map-field")?.getAttribute("data-flight") !== "country")
      visit.current?.("country");
  }
  function open(destination: City) {
    manualOverrideRef.current = true;
    setActive(destination.slug);
    const enter = () => {
      setLoaded(false);
      setFailed(false);
      setMode("city");
      dialog.current?.showModal();
    };
    if (visit.current) visit.current("city", destination, enter);
    else enter();
  }
  useEffect(() => {
    if (mode !== "city" || loaded) return;
    const timer = window.setTimeout(() => setFailed(true), 9500);
    return () => window.clearTimeout(timer);
  }, [mode, loaded]);
  return (
    <section id="world" className="atlas" aria-labelledby="atlas-title">
      <div className="frame atlas-inner">
        <div className="atlas-head">
          <p className="kicker">خريطة المشاريع</p>
          <h2 id="atlas-title">رواسي في المملكة</h2>
          <div className="city-choices" role="group" aria-label="اختر المدينة">
            {cities.map((c) => (
              <button
                key={c.slug}
                aria-pressed={active === c.slug}
                onClick={() => choose(c)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHover(c.slug);
                }}
                onMouseLeave={() => setHover("")}
              >
                {c.name}
                <sup>{projects.filter((p) => p.citySlug === c.slug).length}</sup>
              </button>
            ))}
          </div>
        </div>
        <div className="geography">
          <div className="map-field" dir="ltr">
            <OrbitalView city={city} visit={visit} />
            <div className="province-map" aria-hidden="true">
              <Image unoptimized loading="eager" src="/images/tour/kingdom.webp" fill alt="" />
              <svg viewBox={`0 0 ${w} ${h}`}>
                {SA_PROV.filter((r) => cities.some((c) => c.province === r.id)).map((r) => (
                  <path className={r.id === region ? "province selected" : "province"} key={r.id} d={r.d} />
                ))}
              </svg>
            </div>
            <div className="target" style={{ left: px + "%", top: py + "%" }} aria-hidden="true" />
            {cities.map((c) => {
              const [cx, cy] = saProject(c.lon, c.lat);
              return (
                <button
                  key={c.slug}
                  className={"geopin " + c.slug}
                  style={{ left: (cx * 100) / w + "%", top: (cy * 100) / h + "%" }}
                  dir="rtl"
                  onClick={() => open(c)}
                  aria-pressed={active === c.slug}
                  aria-label={"فتح خريطة " + c.name}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setHover(c.slug);
                  }}
                  onMouseLeave={() => setHover("")}
                >
                  <span>{c.name}</span>
                </button>
              );
            })}
            <div className="north" aria-hidden="true">
              N
              <svg width="20" height="36" viewBox="0 0 20 36">
                <path fill="currentColor" d="M10 0V25L2 32Z" />
                <path stroke="currentColor" d="M10 0L18 32L10 25Z" fill="none" />
              </svg>
            </div>
            <div className="location" aria-hidden="true">
              <LocateFixed size={16} />
              {city.lat.toFixed(3)}° N &nbsp; {city.lon.toFixed(3)}° E
            </div>
          </div>
        </div>
        <div className="atlas-projects">
          <div aria-live="polite" key={city.slug} className="atlas-list">
            {group.map((p) => (
              <Link href={projectHref(p)} key={p.slug}>
                <Image src={p.image} width={135} height={90} alt="" />
                <span>
                  <strong>{p.title}</strong>
                  <small>{p.type}</small>
                </span>
                <ArrowUpLeft size={23} />
              </Link>
            ))}
          </div>
          <button className="street-view" onClick={() => open(city)}>
            <MapPinned size={20} />
            استكشف خريطة {city.name}
            <ArrowUpLeft size={18} />
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="map-modal"
        aria-label={"خريطة " + city.name}
        onClose={() => {
          setMode(null);
          visit.current?.("country");
        }}
      >
        <div className="modal-top">
          <strong>{city.name}</strong>
          <button onClick={() => dialog.current?.close()} aria-label="إغلاق الخريطة">
            <X />
          </button>
        </div>
        <div className="map-body">
          {mode === "city" && (
            <>
              <CityMap city={city} projects={group} onReady={() => setLoaded(true)} />
              {!loaded && (
                <div className="map-wait" role="status">
                  {failed
                    ? "تعذّر تحميل خريطة الشوارع. يمكنك فتح موقع المشروع مباشرة."
                    : "جارٍ تحميل خريطة " + city.name}
                </div>
              )}
            </>
          )}
        </div>
        {mode === "city" && (
          <div className="directions">
            {group.map((p) => (
              <a
                key={p.slug}
                href={`https://www.google.com/maps?q=${p.lat},${p.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                موقع {p.title}
                <ArrowUpLeft size={17} />
              </a>
            ))}
          </div>
        )}
      </dialog>
    </section>
  );
}
