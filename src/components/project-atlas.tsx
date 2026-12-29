"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowUpLeft, Compass, MapPin, Menu, X } from "lucide-react";
import { SA_PROV, SA_VIEW, saProject, saUnproject } from "@/lib/sa-geo";
import { projectHref, type City, type Project } from "@/lib/projects";

const CityMap = dynamic(() => import("./retal/city-map").then((m) => m.CityMap), { ssr: false });

type Mode = "loading" | "spin" | "ready";
type Ov = {
  w: number;
  h: number;
  flat: boolean;
  provs: { id: string; name: string; d: string; x: number; y: number }[];
  cities: { slug: string; x: number; y: number }[];
};
type Sel = { kind: "prov" | "city"; id: string } | null;

const SAUDI = { lat: 24.2, lon: 44.6 };
const SPIN_MS = 3200;

const PROV_LL = SA_PROV.map((p) => ({
  id: p.id,
  name: p.name,
  c: saUnproject(p.c[0], p.c[1]),
  rings: p.d
    .split("Z")
    .filter(Boolean)
    .map((sub) => {
      const pts: [number, number][] = [];
      sub.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (_m, x, y) => {
        pts.push(saUnproject(+x, +y));
        return "";
      });
      return pts;
    })
    .filter((r) => r.length > 2),
}));

type Props = { cities: City[]; projects: Project[] };

export function ProjectAtlas({ cities, projects }: Props) {
  const [drawer, setDrawer] = useState(false);
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(null);
  const [fluidOpen, setFluidOpen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const fluidRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef(false);
  const autoCloseRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [mode, setMode] = useState<Mode>("loading");
  const [pct, setPct] = useState(0);
  const [ov, setOv] = useState<Ov | null>(null);
  const [sel, setSel] = useState<Sel>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [cityView, setCityView] = useState<string | null>(null);
  const [cityLoad, setCityLoad] = useState(false);
  const loadT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [flying, setFlying] = useState(false);

  const flyRef = useRef<
    (lat: number, lon: number, r: number | null, ms: number, back: boolean, cb?: () => void) => void
  >((_a, _b, _r, _ms, _back, cb) => {
    cb?.();
  });
  const cvRef = useRef<string | null>(null);

  useEffect(() => {
    cvRef.current = cityView;
  }, [cityView]);

  const cancelAutoClose = useCallback(() => {
    if (autoCloseRef.current) {
      clearTimeout(autoCloseRef.current);
      autoCloseRef.current = undefined;
    }
  }, []);

  const scheduleAutoClose = useCallback(() => {
    cancelAutoClose();
    if (!drawerRef.current) return;
    autoCloseRef.current = setTimeout(() => {
      setDrawer(false);
      autoCloseRef.current = undefined;
    }, 3000);
  }, [cancelAutoClose]);

  useEffect(() => {
    drawerRef.current = drawer;
    if (!drawer) cancelAutoClose();
  }, [drawer, cancelAutoClose]);

  useEffect(() => {
    if (!fluidOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!fluidRef.current?.contains(e.target as Node)) setFluidOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [fluidOpen]);

  const openCity = useCallback(
    (slug: string) => {
      clearTimeout(loadT.current);
      cancelAutoClose();
      setSel({ kind: "city", id: slug });
      setActiveProjectSlug(null);
      setDrawer(false);
      setFluidOpen(false);
      if (cvRef.current) {
        setCityView(slug);
        return;
      }
      const c = cities.find((x) => x.slug === slug);
      if (!c) return;
      setFlying(true);
      const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 10 : 1550;
      flyRef.current(c.lat, c.lon, 1.07, ms, false, () => {
        setCityLoad(true);
        setCityView(slug);
        loadT.current = setTimeout(() => setCityLoad(false), 8000);
      });
    },
    [cities, cancelAutoClose],
  );

  const handleSelectProject = useCallback(
    (slug: string) => {
      cancelAutoClose();
      setActiveProjectSlug(slug);
      setDrawer(true);
    },
    [cancelAutoClose],
  );

  const mapReady = useCallback(() => {
    clearTimeout(loadT.current);
    loadT.current = setTimeout(() => setCityLoad(false), 450);
  }, []);

  const backToGlobe = useCallback(() => {
    clearTimeout(loadT.current);
    cancelAutoClose();
    setCityLoad(false);
    setSel(null);
    setActiveProjectSlug(null);
    setDrawer(false);
    setFluidOpen(false);
    if (!cvRef.current) {
      return;
    }
    setCityView(null);
    const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 10 : 1150;
    flyRef.current(SAUDI.lat, SAUDI.lon, null, ms, true, () => setFlying(false));
  }, [cancelAutoClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (fluidOpen) {
        setFluidOpen(false);
      } else if (drawerRef.current) {
        setDrawer(false);
      } else if (cvRef.current) {
        backToGlobe();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(loadT.current);
      cancelAutoClose();
    };
  }, [backToGlobe, fluidOpen, cancelAutoClose]);

  const provCount = useMemo(() => {
    const m: Record<string, number> = {};
    cities.forEach((c) => {
      m[c.province] = (m[c.province] || 0) + projects.filter((p) => p.citySlug === c.slug).length;
    });
    return m;
  }, [cities, projects]);

  const flatOverlay = useCallback((): Ov => {
    const pad = 20;
    return {
      w: SA_VIEW.w + pad * 2,
      h: SA_VIEW.h + pad * 2,
      flat: true,
      provs: PROV_LL.map((p) => {
        const d = SA_PROV.find((q) => q.id === p.id)!.d;
        const [x, y] = saProject(p.c[0], p.c[1]);
        return { id: p.id, name: p.name, d, x: x + pad, y: y + pad };
      }),
      cities: cities.map((c) => {
        const [x, y] = saProject(c.lon, c.lat);
        return { slug: c.slug, x: x + pad, y: y + pad };
      }),
    };
  }, [cities]);

  useEffect(() => {
    let disposed = false;
    let raf = 0;
    let cleanup = () => {};

    (async () => {
      const el = mount.current;
      const box = stage.current;
      if (!el || !box) return;

      const THREE = await import("three");
      if (disposed) return;

      const isHD = !matchMedia("(pointer: coarse)").matches;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
      } catch {
        setOv(flatOverlay());
        setMode("ready");
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);
      renderer.domElement.className = "gl-canvas";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
      const R = 1;
      const toVec = (lat: number, lon: number, r = R) => {
        const phi = THREE.MathUtils.degToRad(90 - lat);
        const th = THREE.MathUtils.degToRad(lon + 180);
        return new THREE.Vector3(
          -r * Math.sin(phi) * Math.cos(th),
          r * Math.cos(phi),
          r * Math.sin(phi) * Math.sin(th),
        );
      };

      const mgr = new THREE.LoadingManager();
      mgr.onProgress = (_u, l, t) => setPct(Math.round((l / t) * 100));
      const tl = new THREE.TextureLoader(mgr);
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const prep = (t: import("three").Texture, srgb = true) => {
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        return t;
      };

      const day = prep(tl.load(isHD ? "/globe/earth_4k.jpg" : "/globe/earth_1k.jpg"));
      let spec: import("three").Texture | null = null;

      const earth = new THREE.Group();
      scene.add(earth);
      const earthMat = new THREE.MeshPhongMaterial({
        map: day,
        specular: new THREE.Color(0x223344),
        shininess: 10,
      });
      earth.add(new THREE.Mesh(new THREE.SphereGeometry(R, 192, 128), earthMat));
      scene.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(R * 1.14, 96, 64),
          new THREE.ShaderMaterial({
            transparent: true,
            side: THREE.BackSide,
            depthWrite: false,
            vertexShader:
              "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
            fragmentShader:
              "varying vec3 n;void main(){float i=pow(0.62-dot(n,vec3(0,0,1.)),3.);gl_FragColor=vec4(.42,.68,.95,clamp(i*0.9,0.,.55));}",
          }),
        ),
      );
      scene.add(new THREE.AmbientLight(0xdde8f5, 1.6));
      const sun = new THREE.DirectionalLight(0xffffff, 2.1);
      sun.position.set(-3, 1.6, 4);
      scene.add(sun);

      const finalDist = () => {
        const aspect = Math.max(0.4, box.clientWidth / Math.max(1, box.clientHeight));
        const coarse = matchMedia("(pointer: coarse)").matches;
        const need = coarse
          ? Math.max(0.36 / 0.82, 0.42 / (0.86 * aspect))
          : Math.max(0.42 / 0.82, 0.46 / (0.86 * aspect));
        return 1 + need / (2 * Math.tan(THREE.MathUtils.degToRad(18)));
      };

      const cur = { lat: SAUDI.lat, lon: SAUDI.lon, r: 3 };
      const place = (lat: number, lon: number, r: number) => {
        cur.lat = lat;
        cur.lon = lon;
        cur.r = r;
        camera.position.copy(toVec(lat, lon, r));
        camera.lookAt(0, 0, 0);
        camera.updateMatrixWorld();
      };
      const START = { lat: 8, lon: SAUDI.lon - 250, r: 3.4 };
      place(START.lat, START.lon, START.r);

      const buildOv = () => {
        const w = box.clientWidth;
        const h = box.clientHeight;
        if (!w || !h) return;
        camera.updateMatrixWorld();
        const proj = (lon: number, lat: number): [number, number] => {
          const v = toVec(lat, lon, R * 1.004).project(camera);
          return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
        };
        setOv({
          w,
          h,
          flat: false,
          provs: PROV_LL.map((p) => {
            const d = p.rings
              .map(
                (r) =>
                  "M" +
                  r
                    .map(([lo, la]) =>
                      proj(lo, la)
                        .map((n) => n.toFixed(1))
                        .join(","),
                    )
                    .join("L") +
                  "Z",
              )
              .join("");
            const [x, y] = proj(p.c[0], p.c[1]);
            return { id: p.id, name: p.name, d, x, y };
          }),
          cities: cities.map((c) => {
            const [x, y] = proj(c.lon, c.lat);
            return { slug: c.slug, x, y };
          }),
        });
      };

      let state: Mode | "fly" = "loading";
      let fly: {
        a: typeof cur;
        b: typeof cur;
        t0: number;
        ms: number;
        back: boolean;
        cb?: () => void;
      } | null = null;

      flyRef.current = (lat, lon, r, ms, back, cb) => {
        fly = {
          a: { ...cur },
          b: { lat, lon, r: r ?? finalDist() },
          t0: performance.now(),
          ms,
          back,
          cb,
        };
        state = "fly";
      };

      let t0 = 0;
      const ease = (t: number) => 1 - Math.pow(1 - t, 3.2);
      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (state === "ready" && !cvRef.current) {
          place(SAUDI.lat, SAUDI.lon, finalDist());
          renderer.render(scene, camera);
          buildOv();
        }
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      let visible = true;
      const io = new IntersectionObserver(
        ([e]) => {
          visible = e.isIntersecting;
        },
        { threshold: 0 },
      );
      io.observe(el);

      let inView = false;
      let started = false;
      const io2 = new IntersectionObserver(
        ([e]) => {
          inView = e.isIntersecting;
        },
        { threshold: 0.15 },
      );
      io2.observe(el);

      mgr.onLoad = () => {
        setPct(100);
        setTimeout(() => {
          if (disposed) return;
          state = "spin";
          setMode("spin");
          renderer.render(scene, camera);
        }, 80);
      };

      const nav = navigator as Navigator & { deviceMemory?: number };
      const big =
        renderer.capabilities.maxTextureSize >= 8192 &&
        !matchMedia("(pointer: coarse)").matches &&
        (nav.deviceMemory ?? 8) >= 4;

      const swap = (url: string) =>
        new THREE.TextureLoader().load(url, (hi) => {
          if (disposed) {
            hi.dispose();
            return;
          }
          prep(hi);
          if (!spec) {
            spec = prep(tl.load("/globe/earth_specular_2048.jpg"), false);
            earthMat.specularMap = spec;
          }
          const old = earthMat.map;
          earthMat.map = hi;
          earthMat.needsUpdate = true;
          old?.dispose();
          if (state === "ready") renderer.render(scene, camera);
        });

      const upgrade = () => {
        if (big) swap("/globe/earth_8k.jpg");
        else if (!isHD) swap("/globe/earth_4k.jpg");
      };

      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!visible) return;
        if (state === "spin") {
          if (!started) {
            if (!inView && !reduce) return;
            started = true;
            t0 = performance.now();
            upgrade();
          }
          const D = reduce ? 10 : SPIN_MS;
          const k = Math.min(1, (performance.now() - t0) / D);
          const e = ease(k);
          place(
            START.lat + (SAUDI.lat - START.lat) * e,
            START.lon + (SAUDI.lon - START.lon) * e,
            START.r + (finalDist() - START.r) * e,
          );
          renderer.render(scene, camera);
          if (k >= 1) {
            state = "ready";
            setMode("ready");
            place(SAUDI.lat, SAUDI.lon, finalDist());
            renderer.render(scene, camera);
            buildOv();
          }
        } else if (state === "fly" && fly) {
          const k = Math.min(1, (performance.now() - fly.t0) / fly.ms);
          const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          place(
            fly.a.lat + (fly.b.lat - fly.a.lat) * e,
            fly.a.lon + (fly.b.lon - fly.a.lon) * e,
            fly.a.r + (fly.b.r - fly.a.r) * e,
          );
          renderer.render(scene, camera);
          if (k >= 1) {
            const f = fly;
            fly = null;
            state = "ready";
            if (f.back) buildOv();
            f.cb?.();
          }
        } else if (state === "loading") {
          renderer.render(scene, camera);
        }
      };
      loop();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        io2.disconnect();
        scene.traverse((o) => {
          const m = o as import("three").Mesh;
          m.geometry?.dispose?.();
          (m.material as import("three").Material | undefined)?.dispose?.();
        });
        [earthMat.map, spec].forEach((t) => t?.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    })().catch(() => {
      setOv(flatOverlay());
      setMode("ready");
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [cities, flatOverlay]);

  const cityOf = (slug: string) => cities.find((c) => c.slug === slug) ?? cities[0];
  const selCities = !sel
    ? cities
    : sel.kind === "city"
      ? cities.filter((c) => c.slug === sel.id)
      : cities.filter((c) => c.province === sel.id);
  const groups = selCities
    .map((c) => {
      const items = projects.filter((p) => p.citySlug === c.slug);
      const sorted = activeProjectSlug
        ? [...items].sort((a, b) =>
            a.slug === activeProjectSlug ? -1 : b.slug === activeProjectSlug ? 1 : 0,
          )
        : items;
      return { c, items: sorted };
    })
    .filter((g) => g.items.length);
  const shown = groups.reduce((n, g) => n + g.items.length, 0);
  const selName = !sel
    ? ""
    : sel.kind === "city"
      ? cityOf(sel.id).name
      : (SA_PROV.find((p) => p.id === sel.id)?.name ?? "");
  const activeProv = sel ? (sel.kind === "prov" ? sel.id : cityOf(sel.id).province) : null;
  const fluidItems = [
    {
      id: "all",
      label: "الكل",
      count: projects.length,
      active: !sel,
    },
    ...cities.map((c) => ({
      id: c.slug,
      label: c.name,
      count: projects.filter((p) => p.citySlug === c.slug).length,
      active: sel?.kind === "city" && sel.id === c.slug,
    })),
  ];

  return (
    <section id="world" className="gl" aria-labelledby="atlas-title">
      <div className={`gl-frame gl--${mode}`}>
        <div className={`gl-head ${cityView ? "is-hidden" : ""}`}>
          <p className="gl-kicker">خريطة المشاريع</p>
          <h2 id="atlas-title" className="gl-title">
            رواسي في المملكة
          </h2>
          <button
            type="button"
            className={`gl-burger ${drawer ? "is-hidden" : ""}`}
            onClick={() => setDrawer(true)}
            aria-expanded={drawer}
            aria-controls="gl-drawer"
          >
            <Menu size={17} aria-hidden="true" />
            <span>المشاريع</span>
            <b>{shown}</b>
          </button>
        </div>

        <div className="gl-stage" ref={stage}>
          <div
            className="gl-canvas-wrap"
            ref={mount}
            onPointerDown={() => {
              if (drawerRef.current) scheduleAutoClose();
            }}
          />

          <div className={`gl-loader ${mode === "loading" ? "is-on" : ""}`} aria-hidden={mode !== "loading"}>
            <div className="gl-ring">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="44" className="gl-ring-bg" />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  className="gl-ring-fg"
                  style={{ strokeDashoffset: 276 - (276 * pct) / 100 }}
                />
              </svg>
              <span>{pct}%</span>
            </div>
            <p>جارٍ تحميل الخريطة</p>
          </div>

          {cityView && (
            <div className="gl-citywrap">
              <CityMap
                city={cityOf(cityView)}
                projects={projects.filter((p) => p.citySlug === cityView)}
                activeProjectSlug={activeProjectSlug}
                onReady={mapReady}
                onSelectProject={handleSelectProject}
                onMapInteract={scheduleAutoClose}
              />
              {!drawer && (
                <button
                  type="button"
                  className="gl-city-projects"
                  onClick={() => {
                    cancelAutoClose();
                    setDrawer(true);
                  }}
                  aria-expanded={drawer}
                  aria-controls="gl-drawer"
                >
                  <Menu size={16} aria-hidden="true" />
                  <span>المشاريع</span>
                  <b>{shown}</b>
                </button>
              )}
            </div>
          )}

          <div className={`gl-cityload ${cityLoad ? "is-on" : ""}`} aria-hidden={!cityLoad}>
            <span className="gl-dots">
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>

          {ov && (
            <svg
              className={`gl-ov ${ov.flat ? "is-flat" : ""} ${mode === "ready" && !cityView && !flying ? "is-on" : ""}`}
              viewBox={`0 0 ${ov.w} ${ov.h}`}
              preserveAspectRatio="xMidYMid meet"
              role="group"
              aria-label="مناطق المملكة العربية السعودية"
            >
              <g>
                {ov.provs.map((p) => (
                  <path
                    key={p.id}
                    d={p.d}
                    className={`gl-prov ${provCount[p.id] ? "has" : ""} ${hover === p.id ? "is-hover" : ""} ${activeProv === p.id ? "is-sel" : ""}`}
                    onMouseEnter={() => setHover(p.id)}
                    onMouseLeave={() => setHover(null)}
                    onClick={() => {
                      const c = cities.find(
                        (item) =>
                          item.province === p.id && projects.some((q) => q.citySlug === item.slug),
                      );
                      if (c) openCity(c.slug);
                    }}
                  />
                ))}
              </g>
              <g className="gl-labels">
                {ov.provs
                  .filter((p) => !ov.cities.some((c) => cityOf(c.slug).province === p.id))
                  .map((p) => (
                    <g
                      key={p.id}
                      transform={`translate(${p.x},${p.y})`}
                      className={`gl-plabel ${provCount[p.id] ? "has" : ""}`}
                    >
                      <g className="gl-pill">
                        {(() => {
                          const n = provCount[p.id] || 0;
                          const w = Math.max(76, p.name.length * 8 + 24) + (n ? 26 : 0);
                          return (
                            <>
                              <rect x={-w / 2} y={-14} width={w} height={28} rx={14} />
                              <text textAnchor="middle" dominantBaseline="middle" x={n ? 12 : 0} y={1}>
                                {p.name}
                              </text>
                              {n > 0 && (
                                <>
                                  <circle cx={-w / 2 + 16} cy={0} r={9} className="gl-badge" />
                                  <text
                                    x={-w / 2 + 16}
                                    y={1}
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    className="gl-badge-n"
                                  >
                                    {n}
                                  </text>
                                </>
                              )}
                            </>
                          );
                        })()}
                      </g>
                    </g>
                  ))}
              </g>
              <g>
                {ov.cities.map((c) => {
                  const city = cityOf(c.slug);
                  const n = projects.filter((p) => p.citySlug === c.slug).length;
                  const on = sel?.kind === "city" && sel.id === c.slug;
                  return (
                    <g
                      key={c.slug}
                      data-city={c.slug}
                      className={`gl-pin ${on ? "is-sel" : ""}`}
                      transform={`translate(${c.x},${c.y})`}
                      tabIndex={0}
                      role="button"
                      aria-label={`${city.name}: ${n} مشاريع`}
                      onClick={() => openCity(c.slug)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openCity(c.slug);
                        }
                      }}
                    >
                      <circle r="22" className="gl-pulse" />
                      <circle r="13" className="gl-pin-c" />
                      <text y="1" textAnchor="middle" dominantBaseline="middle" className="gl-pin-n">
                        {n}
                      </text>
                      <text y="-24" textAnchor="middle" className="gl-pin-l">
                        {city.name}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          )}

          <div
            ref={fluidRef}
            className={`gl-fluid ${mode === "ready" ? "is-on" : ""}`}
            data-expanded={fluidOpen}
          >
            <button
              type="button"
              className="gl-fluid-trigger"
              aria-expanded={fluidOpen}
              aria-controls="gl-fluid-menu"
              aria-haspopup="menu"
              onClick={() => setFluidOpen((v) => !v)}
            >
              <span className="gl-fluid-icon" aria-hidden="true">
                <span className="gl-fi-open">
                  <Compass size={18} />
                </span>
                <span className="gl-fi-close">
                  <X size={18} />
                </span>
              </span>
              <span className="gl-fluid-label">{selName || "الكل"}</span>
              <b className="gl-fluid-badge">{shown}</b>
            </button>
            <div
              id="gl-fluid-menu"
              className="gl-fluid-stack"
              role="menu"
              aria-label="المدن والمحافظات"
              aria-hidden={!fluidOpen}
            >
              {fluidItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={item.active}
                  data-city={item.id}
                  tabIndex={fluidOpen ? 0 : -1}
                  style={{ "--idx": idx } as React.CSSProperties}
                  className={`gl-fluid-item ${item.active ? "is-on" : ""}`}
                  onClick={() => (item.id === "all" ? backToGlobe() : openCity(item.id))}
                >
                  <span>{item.label}</span>
                  <b>{item.count}</b>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className={`gl-mini ${cityView ? "is-on" : ""}`}
            onClick={backToGlobe}
            aria-label="العودة إلى خريطة المملكة"
          >
            <span>السعودية</span>
          </button>

          <aside
            id="gl-drawer"
            className={`gl-panel ${drawer ? "is-open" : ""}`}
            aria-live="polite"
            aria-hidden={!drawer}
            onPointerDown={cancelAutoClose}
            onPointerMove={cancelAutoClose}
            onPointerEnter={cancelAutoClose}
            onTouchStart={cancelAutoClose}
            onWheel={cancelAutoClose}
            onScroll={cancelAutoClose}
            onFocusCapture={cancelAutoClose}
          >
            <div className="gl-panel-head">
              <div className="gl-panel-title">
                <span className="gl-panel-kicker">{sel ? "مشاريع المدينة" : "محفظة رواسي"}</span>
                <h3>{sel ? `مشاريع ${selName}` : "جميع المشاريع"}</h3>
              </div>
              <span className="gl-count">{shown}</span>
              <button
                type="button"
                className="gl-x"
                onClick={() => setDrawer(false)}
                aria-label="إغلاق القائمة"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            {sel && (
              <button type="button" className="gl-clear" onClick={backToGlobe}>
                <X size={14} aria-hidden="true" />
                <span>العودة لعرض كل المملكة</span>
              </button>
            )}
            <div className="gl-list">
              {groups.length === 0 && <p className="gl-empty">لا توجد مشاريع حالياً في {selName}.</p>}
              {groups.map(({ c, items }) => (
                <div key={c.slug} className="gl-group">
                  <p className="gl-gk">
                    <MapPin size={13} aria-hidden="true" />
                    <span>{c.name}</span>
                    <b>{items.length}</b>
                  </p>
                  <ul>
                    {items.map((p) => {
                      const isActive = p.slug === activeProjectSlug;
                      return (
                        <li key={p.slug} className={isActive ? "is-active" : undefined}>
                          <div className="gl-card-media">
                            <Image src={p.image} fill sizes="(max-width: 900px) 92vw, 350px" alt="" />
                            <span className="gl-card-chip">{p.category}</span>
                            {isActive && <span className="gl-card-badge">المشروع المحدد</span>}
                          </div>
                          <div className="gl-card-body">
                            <strong>{p.title}</strong>
                            <span>
                              {c.name} · {p.type}
                            </span>
                            <Link href={projectHref(p)} className="gl-go" aria-label={`صفحة ${p.title}`}>
                              <span>عرض المشروع</span>
                              <ArrowUpLeft size={15} aria-hidden="true" />
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
