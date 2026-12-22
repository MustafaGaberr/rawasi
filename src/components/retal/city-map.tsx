"use client";
import { useEffect, useRef, useState } from "react";
import { Layers, Move, Lock } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";
import { projectHref, type City, type Project } from "@/lib/projects";

/**
 * Real interactive map (MapLibre GL, BSD-3).
 * - Map style + data: OpenFreeMap "liberty" (OpenMapTiles schema, OpenStreetMap data, ODbL). Free, no key, commercial use allowed with attribution.
 * - Satellite: EOxCloudless 2016 (Sentinel-2, CC BY 4.0, commercial use allowed with attribution). 10 m/px, so it is sharp at city scale only.
 * Project pins come from the city and project records.
 */
const STYLE = "https://tiles.openfreemap.org/styles/liberty";
const EOX = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg";

const AR_TEXT = ["coalesce", ["get", "name:ar"], ["get", "name:latin"], ["get", "name"]];

export function CityMap({
  city,
  projects,
  onReady,
}: {
  city: City;
  projects: Project[];
  onReady?: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);
  const [sat, setSat] = useState(false);
  const satRef = useRef(false);
  const [pan, setPan] = useState(false);
  const apply = useRef<() => void>(() => {});

  useEffect(() => {
    let disposed = false;
    (async () => {
      const ml = await import("maplibre-gl");
      ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      if (disposed || !box.current) return;
      const map = new ml.Map({
        container: box.current,
        style: STYLE,
        center: [city.lon, city.lat],
        zoom: 8.6,
        pitch: 0,
        bearing: 0,
        attributionControl: false,
        maxZoom: 18,
        minZoom: 6,
        dragRotate: true,
      });
      mapRef.current = map;
      map.scrollZoom.disable();
      // Touch: the page scroll owns one finger. The map only moves after the user deliberately turns on panning.
      if (matchMedia("(pointer: coarse)").matches) {
        map.dragPan.disable();
        map.touchZoomRotate.disable();
        map.touchPitch.disable();
        map.scrollZoom.disable();
      }
      map.addControl(
        new ml.AttributionControl({
          compact: true,
          customAttribution:
            'Satellite: <a href="https://cloudless.eox.at" target="_blank" rel="noopener">EOxCloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017), CC BY 4.0',
        }),
        "bottom-left",
      );
      map.addControl(
        new ml.NavigationControl({ showCompass: true }),
        matchMedia("(max-width:900px)").matches ? "top-left" : "bottom-right",
      );

      const orig = new Map<string, unknown>();
      apply.current = () => {
        const on = satRef.current;
        if (!map.getLayer("eox-sat")) return;
        map.setLayoutProperty("eox-sat", "visibility", on ? "visible" : "none");
        for (const l of map.getStyle().layers) {
          if (l.id === "eox-sat") continue;
          if (
            l.type === "background" ||
            l.type === "raster" ||
            (l.type === "fill" && !/building/.test(l.id))
          ) {
            if (l.type === "background")
              map.setPaintProperty(l.id, "background-color", on ? "#0b1220" : "#f8f4f0");
            else map.setLayoutProperty(l.id, "visibility", on ? "none" : "visible");
          }
          if (l.type === "symbol") {
            if (!orig.has(l.id))
              orig.set(l.id, [
                map.getPaintProperty(l.id, "text-color"),
                map.getPaintProperty(l.id, "text-halo-color"),
              ]);
            const [c, h] = orig.get(l.id) as [unknown, unknown];
            map.setPaintProperty(l.id, "text-color", on ? "#ffffff" : (c as string));
            map.setPaintProperty(l.id, "text-halo-color", on ? "rgba(8,20,40,.85)" : (h as string));
          }
        }
      };

      map.on("load", () => {
        if (disposed) return;
        const first = map.getStyle().layers.find((l: { type: string }) => l.type !== "background")?.id;
        map.addSource("eox", { type: "raster", tiles: [EOX], tileSize: 256, maxzoom: 13, attribution: "" });
        map.addLayer(
          {
            id: "eox-sat",
            type: "raster",
            source: "eox",
            layout: { visibility: "none" },
            paint: { "raster-fade-duration": 300 },
          },
          first,
        );
        for (const l of map.getStyle().layers)
          if (l.type === "symbol" && map.getLayoutProperty(l.id, "text-field"))
            map.setLayoutProperty(l.id, "text-field", AR_TEXT as never);
        for (const l of map.getStyle().layers)
          if (/shield/.test(l.id)) map.setLayoutProperty(l.id, "visibility", "none");
        apply.current();

        const bounds = new ml.LngLatBounds();
        projects.forEach((p) => {
          const lng = p.lng,
            lat = p.lat;
          bounds.extend([lng, lat]);
          const el = document.createElement("button");
          el.className = "cm-mk";
          el.setAttribute("aria-label", p.title);
          const t = document.createElement("span");
          t.textContent = p.title;
          el.appendChild(t);
          const popup = new ml.Popup({
            offset: 34,
            closeButton: false,
            className: "cm-popup",
            maxWidth: "280px",
          });
          const pop = document.createElement("div");
          pop.className = "cm-pop-in";
          pop.dir = "rtl";
          const img = document.createElement("img");
          img.src = p.image;
          img.alt = "";
          const tx = document.createElement("div");
          const s1 = document.createElement("strong");
          s1.textContent = p.title;
          const s2 = document.createElement("small");
          s2.textContent = `${p.category} · ${city.name}`;
          const a = document.createElement("a");
          a.href = projectHref(p);
          a.textContent = "عرض المشروع";
          tx.append(s1, s2, a);
          pop.append(img, tx);
          popup.setDOMContent(pop);
          new ml.Marker({ element: el, anchor: "bottom" }).setLngLat([lng, lat]).setPopup(popup).addTo(map);
        });
        // Arrival framing. Desktop keeps the cinematic 3D tilt on the city centre.
        // Touch screens get a flat view fitted to the pins, so no pin or its label is cut by the map edge.
        if (matchMedia("(pointer: coarse)").matches) {
          // The projects sheet covers the lower half of the map on phones, so keep the pins in the strip above it.
          const h = box.current?.clientHeight ?? 0;
          map.fitBounds(bounds, {
            padding: { top: 104, bottom: Math.round(h * 0.19), left: 56, right: 56 },
            maxZoom: 12.6,
            pitch: 0,
            bearing: 0,
            duration: matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 1450,
          });
        } else {
          // Real project coordinates can be far apart inside one city (Jeddah has two), so frame the pins themselves.
          map.fitBounds(bounds, {
            padding: { top: 140, bottom: 140, left: 180, right: 180 },
            maxZoom: 12.2,
            pitch: 45,
            bearing: -12,
            duration: matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 1600,
          });
        }
        onReady?.();
      });
    })().catch(() => {
      // The parent keeps the direct directions available and reports the load timeout.
      mapRef.current?.remove();
      mapRef.current = null;
    });
    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city.slug]);

  useEffect(() => {
    satRef.current = sat;
    apply.current();
  }, [sat]);

  // While the user is deliberately panning, one finger belongs to the map: stop the page from scrolling under it.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const stop = (e: TouchEvent) => {
      if (pan) e.preventDefault();
    };
    el.addEventListener("touchmove", stop, { passive: false });
    return () => el.removeEventListener("touchmove", stop);
  }, [pan]);

  useEffect(() => {
    const m = mapRef.current;
    if (!m) return;
    if (pan) {
      m.dragPan.enable();
      m.touchZoomRotate.enable();
      m.touchPitch.enable();
    } else {
      m.dragPan.disable();
      m.touchZoomRotate.disable();
      m.touchPitch.disable();
    }
  }, [pan]);

  return (
    <div className="cm" key={city.slug}>
      <div className={`cm-map ${pan ? "is-pan" : ""}`} ref={box} />
      <p className="cm-title">
        <span>{city.name}</span>
      </p>
      <button className={`cm-pan ${pan ? "is-on" : ""}`} onClick={() => setPan((v) => !v)} aria-pressed={pan}>
        {pan ? <Lock size={15} /> : <Move size={15} />} {pan ? "قفل التحريك" : "تحريك الخريطة"}
      </button>
      {pan && <p className="cm-hint">اسحب بإصبع واحد لتحريك الخريطة · + و − للتكبير</p>}
      <button
        className={`cm-toggle ${sat ? "is-on" : ""}`}
        onClick={() => setSat((s) => !s)}
        aria-pressed={sat}
      >
        <Layers size={15} /> {sat ? "خريطة" : "قمر صناعي"}
      </button>
    </div>
  );
}
