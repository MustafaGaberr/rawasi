"use client";
import { useEffect, useRef, useState } from "react";
import { Layers, Move, Lock } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { City, Project } from "@/lib/projects";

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
  activeProjectSlug,
  onReady,
  onSelectProject,
  onMapInteract,
}: {
  city: City;
  projects: Project[];
  activeProjectSlug?: string | null;
  onReady?: () => void;
  onSelectProject?: (slug: string) => void;
  onMapInteract?: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);
  const markersRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const onSelectRef = useRef(onSelectProject);
  const onInteractRef = useRef(onMapInteract);
  const [sat, setSat] = useState(false);
  const satRef = useRef(false);
  const [pan, setPan] = useState(false);
  const apply = useRef<() => void>(() => {});

  useEffect(() => {
    onSelectRef.current = onSelectProject;
    onInteractRef.current = onMapInteract;
  }, [onSelectProject, onMapInteract]);

  useEffect(() => {
    markersRef.current.forEach((btn, slug) => {
      btn.classList.toggle("is-active", slug === activeProjectSlug);
    });
  }, [activeProjectSlug]);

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
      const notifyInteract = () => onInteractRef.current?.();
      map.on("dragstart", notifyInteract);
      map.on("dragend", notifyInteract);
      map.on("movestart", (ev) => {
        if (ev.originalEvent) notifyInteract();
      });
      map.on("zoomstart", (ev) => {
        if (ev.originalEvent) notifyInteract();
      });
      map.on("rotatestart", (ev) => {
        if (ev.originalEvent) notifyInteract();
      });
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

        const markers = markersRef.current;
        markers.clear();
        const bounds = new ml.LngLatBounds();
        projects.forEach((p) => {
          const lng = p.lng,
            lat = p.lat;
          bounds.extend([lng, lat]);
          const el = document.createElement("button");
          el.type = "button";
          el.className = "cm-mk";
          el.dataset.project = p.slug;
          el.setAttribute("aria-label", p.title);
          if (p.slug === activeProjectSlug) el.classList.add("is-active");
          const t = document.createElement("span");
          t.textContent = p.title;
          el.appendChild(t);
          el.addEventListener("click", (ev) => {
            ev.stopPropagation();
            onSelectRef.current?.(p.slug);
            map.easeTo({
              center: [lng, lat],
              duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650,
            });
          });
          markers.set(p.slug, el);
          new ml.Marker({ element: el, anchor: "bottom" }).setLngLat([lng, lat]).addTo(map);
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
    const markers = markersRef.current;
    return () => {
      disposed = true;
      markers.clear();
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
    const onPointerDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".cm-mk, .maplibregl-ctrl-group")) {
        onInteractRef.current?.();
      }
    };
    el.addEventListener("touchmove", stop, { passive: false });
    el.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      el.removeEventListener("touchmove", stop);
      el.removeEventListener("pointerdown", onPointerDown);
    };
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
      <button
        type="button"
        className={`cm-pan ${pan ? "is-on" : ""}`}
        onClick={() => setPan((v) => !v)}
        aria-pressed={pan}
      >
        {pan ? <Lock size={15} /> : <Move size={15} />} {pan ? "قفل التحريك" : "تحريك الخريطة"}
      </button>
      {pan && <p className="cm-hint">اسحب بإصبع واحد لتحريك الخريطة · + و − للتكبير</p>}
      <button
        type="button"
        className={`cm-toggle ${sat ? "is-on" : ""}`}
        onClick={() => setSat((s) => !s)}
        aria-pressed={sat}
      >
        <Layers size={15} /> {sat ? "خريطة" : "قمر صناعي"}
      </button>
    </div>
  );
}
