"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, MapPin, Menu, X } from "lucide-react";
import { SA_PROV, SA_VIEW, saProject, saUnproject } from "@/lib/sa-geo";
import { projectHref, type City, type Project } from "@/lib/projects";
import { Reveal } from "./reveal";
import { CityMap } from "./city-map";
import { useWarm } from "./use-warm";

type Mode = "loading" | "spin" | "ready";
type Ov = { w: number; h: number; flat: boolean; provs: { id: string; name: string; d: string; x: number; y: number }[]; cities: { slug: string; x: number; y: number }[] };
type Sel = { kind: "prov" | "city"; id: string } | null;

const SAUDI = { lat: 24.2, lon: 44.6 };
const SPIN_MS = 3800;
// Start fetching three.js and the first (60 KB) texture the moment this module runs, not after hydration finishes.
// desktop starts on the 4k texture so the globe is sharp from the first frame; touch devices keep the 60 KB 1k and upgrade later.
const HD = typeof window !== "undefined" && !matchMedia("(pointer: coarse)").matches;
const early = typeof window !== "undefined" ? { three: import("three"), img: Object.assign(new Image(), { src: HD ? "/globe/earth_4k.jpg" : "/globe/earth_1k.jpg" }) } : null;

// province outlines as lon/lat polylines (parsed once from the SVG path data)
const PROV_LL = SA_PROV.map((p) => ({
  id: p.id, name: p.name, c: saUnproject(p.c[0], p.c[1]),
  rings: p.d.split("Z").filter(Boolean).map((sub) => {
    const pts: [number, number][] = [];
    sub.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (_m, x, y) => { pts.push(saUnproject(+x, +y)); return ""; });
    return pts;
  }).filter((r) => r.length > 2),
}));

export function GlobeSection({ cities: CITIES, projects: PROJECTS }: { cities: City[]; projects: Project[] }) {
  const [drawer, setDrawer] = useState(false);
  const [regions, setRegions] = useState(false);
  const warm = useWarm();
  const stage = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("loading");
  const [pct, setPct] = useState(0);
  const [ov, setOv] = useState<Ov | null>(null);
  const [sel, setSel] = useState<Sel>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [cityView, setCityView] = useState<string | null>(null);
  const [cityLoad, setCityLoad] = useState(false);
  const loadT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [flying, setFlying] = useState(false);
  useEffect(() => { if (sel) setDrawer(true); }, [sel]);
  const flyRef = useRef<(lat: number, lon: number, r: number | null, ms: number, back: boolean, cb?: () => void) => void>((_a, _b, _r, _ms, _back, cb) => { cb?.(); });
  const cvRef = useRef<string | null>(null);
  cvRef.current = cityView;
  const openCity = (slug: string) => {
    clearTimeout(loadT.current);
    setSel({ kind: "city", id: slug });
    if (cvRef.current) { setCityView(slug); return; }
    const c = CITIES.find((x) => x.slug === slug); if (!c) return;
    setFlying(true);
    // real camera fly-in on the globe, then loader while the map loads, then the map
    flyRef.current(c.lat, c.lon, 1.07, matchMedia("(prefers-reduced-motion: reduce)").matches ? 10 : 1700, false, () => {
      setCityLoad(true); setCityView(slug);
      loadT.current = setTimeout(() => setCityLoad(false), 8000);
    });
  };
  const mapReady = () => { clearTimeout(loadT.current); loadT.current = setTimeout(() => setCityLoad(false), 500); };
  const backToGlobe = () => {
    clearTimeout(loadT.current); setCityLoad(false); setSel(null);
    if (!cvRef.current) { return; }
    setCityView(null);
    flyRef.current(SAUDI.lat, SAUDI.lon, null, matchMedia("(prefers-reduced-motion: reduce)").matches ? 10 : 1200, true, () => setFlying(false));
  };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") backToGlobe(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);

  const provCount = useMemo(() => {
    const m: Record<string, number> = {};
    CITIES.forEach((c) => { m[c.province] = (m[c.province] || 0) + PROJECTS.filter((p) => p.citySlug === c.slug).length; });
    return m;
  }, [CITIES, PROJECTS]);

  const flatOverlay = useCallback((): Ov => {
    const pad = 20;
    return {
      w: SA_VIEW.w + pad * 2, h: SA_VIEW.h + pad * 2, flat: true,
      provs: PROV_LL.map((p) => {
        const d = SA_PROV.find((q) => q.id === p.id)!.d;
        const [x, y] = saProject(p.c[0], p.c[1]);
        return { id: p.id, name: p.name, d, x: x + pad, y: y + pad };
      }),
      cities: CITIES.map((c) => { const [x, y] = saProject(c.lon, c.lat); return { slug: c.slug, x: x + pad, y: y + pad }; }),
    };
  }, [CITIES]);

  useEffect(() => {
    let disposed = false, raf = 0, cleanup = () => {};
    (async () => {
      const el = mount.current, box = stage.current; if (!el || !box) return;
      const THREE = await (early?.three ?? import("three"));
      if (disposed) return;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

      let renderer: import("three").WebGLRenderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
      catch { setOv(flatOverlay()); setMode("ready"); return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement); renderer.domElement.className = "gl-canvas";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
      const R = 1;
      const toVec = (lat: number, lon: number, r = R) => {
        const phi = THREE.MathUtils.degToRad(90 - lat), th = THREE.MathUtils.degToRad(lon + 180);
        return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
      };

      const mgr = new THREE.LoadingManager();
      mgr.onProgress = (_u, l, t) => setPct(Math.round((l / t) * 100));
      const tl = new THREE.TextureLoader(mgr);
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const prep = (t: import("three").Texture, srgb = true) => {
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso; t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; return t;
      };
      // Reuse the image that was already requested at module load (one download, no second request).
      const day = prep(new THREE.Texture());
      mgr.itemStart("day");
      const pre = early?.img;
      const fin = () => { if (pre && pre.naturalWidth) { day.image = pre; day.needsUpdate = true; mgr.itemEnd("day"); } else { tl.load(HD ? "/globe/earth_4k.jpg" : "/globe/earth_1k.jpg", (t) => { day.image = t.image; day.needsUpdate = true; mgr.itemEnd("day"); }, undefined, () => mgr.itemEnd("day")); } };
      if (pre?.complete) setTimeout(fin, 0); else if (pre) { pre.addEventListener("load", fin, { once: true }); pre.addEventListener("error", fin, { once: true }); } else setTimeout(fin, 0);
      let spec: import("three").Texture | null = null;

      const earth = new THREE.Group(); scene.add(earth);
      const earthMat = new THREE.MeshPhongMaterial({ map: day, specular: new THREE.Color(0x223344), shininess: 10 });
      earth.add(new THREE.Mesh(new THREE.SphereGeometry(R, 192, 128), earthMat));
      scene.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.14, 96, 64), new THREE.ShaderMaterial({
        transparent: true, side: THREE.BackSide, depthWrite: false,
        vertexShader: "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "varying vec3 n;void main(){float i=pow(0.62-dot(n,vec3(0,0,1.)),3.);gl_FragColor=vec4(.42,.68,.95,clamp(i*0.9,0.,.55));}",
      })));
      scene.add(new THREE.AmbientLight(0xdde8f5, 1.6));
      const sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(-3, 1.6, 4); scene.add(sun);

      const finalDist = () => {
        const aspect = box.clientWidth / box.clientHeight;
        const coarse = matchMedia("(pointer: coarse)").matches;
        // touch screens get a closer camera so the kingdom fills more of the small stage
        const need = coarse ? Math.max(0.36 / 0.82, 0.42 / (0.86 * aspect)) : Math.max(0.3 / 0.82, 0.36 / (0.86 * aspect)); // visible surface height needed (sphere units)
        return 1 + need / (2 * Math.tan(THREE.MathUtils.degToRad(18)));
      };
      const cur = { lat: SAUDI.lat, lon: SAUDI.lon, r: 3 };
      const place = (lat: number, lon: number, r: number) => { cur.lat = lat; cur.lon = lon; cur.r = r; camera.position.copy(toVec(lat, lon, r)); camera.lookAt(0, 0, 0); camera.updateMatrixWorld(); };
      const START = { lat: 8, lon: SAUDI.lon - 250, r: 3.4 };
      place(START.lat, START.lon, START.r);

      const buildOv = () => {
        const w = box.clientWidth, h = box.clientHeight;
        camera.updateMatrixWorld();
        const proj = (lon: number, lat: number): [number, number] => { const v = toVec(lat, lon, R * 1.004).project(camera); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
        setOv({
          w, h, flat: false,
          provs: PROV_LL.map((p) => {
            const d = p.rings.map((r) => "M" + r.map(([lo, la]) => proj(lo, la).map((n) => n.toFixed(1)).join(",")).join("L") + "Z").join("");
            const [x, y] = proj(p.c[0], p.c[1]); return { id: p.id, name: p.name, d, x, y };
          }),
          cities: CITIES.map((c) => { const [x, y] = proj(c.lon, c.lat); return { slug: c.slug, x, y }; }),
        });
      };

      let state: Mode | "fly" = "loading";
      let fly: { a: typeof cur; b: typeof cur; t0: number; ms: number; back: boolean; cb?: () => void } | null = null;
      flyRef.current = (lat, lon, r, ms, back, cb) => {
        fly = { a: { ...cur }, b: { lat, lon, r: r ?? finalDist() }, t0: performance.now(), ms, back, cb }; state = "fly";
      };
      let t0 = 0;
      const ease = (t: number) => 1 - Math.pow(1 - t, 3.2);
      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
        if (state === "ready" && !cvRef.current) { place(SAUDI.lat, SAUDI.lon, finalDist()); renderer.render(scene, camera); buildOv(); }
      };
      resize(); const ro = new ResizeObserver(resize); ro.observe(el);

      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }); io.observe(el);
      let loaded = false;
      mgr.onLoad = () => { loaded = true; setPct(100); setTimeout(() => { if (disposed) return; state = "spin"; setMode("spin"); renderer.render(scene, camera); window.dispatchEvent(new Event("rt-globe-ready")); }, 120); };
      // The intro only plays once the section is on screen, so the user always sees it from the start.
      let inView = false, started = false;
      const io2 = new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.3 }); io2.observe(el);

      // progressive: sharp texture streams in after the light one; swap is invisible
      const nav = navigator as Navigator & { deviceMemory?: number };
      const big = renderer.capabilities.maxTextureSize >= 8192 && !matchMedia("(pointer: coarse)").matches && (nav.deviceMemory ?? 8) >= 4;
      const swap = (url: string, next?: () => void) => new THREE.TextureLoader().load(url, (hi) => {
        if (disposed) { hi.dispose(); return; }
        prep(hi);
        if (!spec) { spec = prep(tl.load("/globe/earth_specular_2048.jpg"), false); earthMat.specularMap = spec; }
        const old = earthMat.map; earthMat.map = hi; earthMat.needsUpdate = true; old?.dispose();
        if (state === "ready") renderer.render(scene, camera);
        next?.();
      });
      // 4k (0.7 MB) is the base texture now, so the globe is sharp from the first frame; 8k (2.8 MB) still streams in on big screens.
      const upgrade = () => { if (big) swap("/globe/earth_8k.jpg"); else if (!HD) swap("/globe/earth_4k.jpg"); };

      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!visible) return;
        if (state === "spin") {
          if (!started) { if (!inView) return; started = true; t0 = performance.now(); upgrade(); }
          const D = reduce ? 10 : SPIN_MS, k = Math.min(1, (performance.now() - t0) / D), e = ease(k);
          place(START.lat + (SAUDI.lat - START.lat) * e, START.lon + (SAUDI.lon - START.lon) * e, START.r + (finalDist() - START.r) * e);
          renderer.render(scene, camera);
          if (k >= 1) { state = "ready"; setMode("ready"); place(SAUDI.lat, SAUDI.lon, finalDist()); renderer.render(scene, camera); buildOv(); }
        } else if (state === "fly" && fly) {
          const k = Math.min(1, (performance.now() - fly.t0) / fly.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          place(fly.a.lat + (fly.b.lat - fly.a.lat) * e, fly.a.lon + (fly.b.lon - fly.a.lon) * e, fly.a.r + (fly.b.r - fly.a.r) * e);
          renderer.render(scene, camera);
          if (k >= 1) { const f = fly; fly = null; if (f.back) { state = "ready"; buildOv(); } else state = "ready"; f.cb?.(); }
        } else if (state === "loading") { renderer.render(scene, camera); }
        // "ready": the globe is settled and stops; no more rendering needed except on resize
      };
      loop(); void loaded;

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); io2.disconnect();
        scene.traverse((o) => { const m = o as import("three").Mesh; m.geometry?.dispose?.(); (m.material as import("three").Material | undefined)?.dispose?.(); });
        [earthMat.map, spec].forEach((t) => t?.dispose());
        renderer.dispose(); renderer.domElement.remove();
      };
    })().catch(() => { setOv(flatOverlay()); setMode("ready"); });
    return () => { disposed = true; cleanup(); };
  }, [CITIES, flatOverlay]);

  // list filtering
  const cityOf = (slug: string) => CITIES.find((c) => c.slug === slug)!;
  const selCities = !sel ? CITIES : sel.kind === "city" ? CITIES.filter((c) => c.slug === sel.id) : CITIES.filter((c) => c.province === sel.id);
  const groups = selCities.map((c) => ({ c, items: PROJECTS.filter((p) => p.citySlug === c.slug) })).filter((g) => g.items.length);
  const shown = groups.reduce((n, g) => n + g.items.length, 0);
  const selName = !sel ? "" : sel.kind === "city" ? cityOf(sel.id).name : SA_PROV.find((p) => p.id === sel.id)?.name ?? "";
  const pick = (s: Sel) => setSel((cur) => (cur && s && cur.kind === s.kind && cur.id === s.id ? null : s));
  const activeProv = sel ? (sel.kind === "prov" ? sel.id : cityOf(sel.id).province) : null;

  return (
    <section id="world" className="gl" aria-label="مجتمعات رواسي على الخريطة">
      <div className={`gl-frame gl--${mode}`}>
        <div className="gl-head">
          <p className="rt-eyebrow">عالم رواسي</p>
          <h2 className="rt-h2">اكتشف مجتمعاتنا <em>في أنحاء المملكة</em></h2>
          <button className={`gl-burger ${drawer ? "is-hidden" : ""}`} onClick={() => setDrawer(true)} aria-expanded={drawer} aria-controls="gl-drawer"><Menu size={18} /> المشاريع <b>{shown}</b></button>
        </div>
        <div className="gl-stage" ref={stage}>
            <div className="gl-canvas-wrap" ref={mount} />
            <div className={`gl-loader ${mode === "loading" ? "is-on" : ""}`} aria-hidden={mode !== "loading"}>
              <div className="gl-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" className="gl-ring-bg" /><circle cx="50" cy="50" r="44" className="gl-ring-fg" style={{ strokeDashoffset: 276 - (276 * pct) / 100 }} /></svg><span>{pct}%</span></div>
              <p>جارٍ تحميل الكرة الأرضية</p>
            </div>
            {cityView && <div className="gl-citywrap"><CityMap city={cityOf(cityView)} projects={PROJECTS.filter((p) => p.citySlug === cityView)} onReady={mapReady} /></div>}
            <div className={`gl-cityload ${cityLoad ? "is-on" : ""}`} aria-hidden={!cityLoad}><span className="gl-dots"><i /><i /><i /><i /></span></div>
            {ov && (
              <svg className={`gl-ov ${ov.flat ? "is-flat" : ""} ${mode === "ready" && !cityView && !flying ? "is-on" : ""}`} viewBox={`0 0 ${ov.w} ${ov.h}`} preserveAspectRatio="xMidYMid meet" role="group" aria-label="مناطق المملكة العربية السعودية">
                <g>
                  {ov.provs.map((p) => (
                    <path key={p.id} d={p.d} className={`gl-prov ${provCount[p.id] ? "has" : ""} ${hover === p.id ? "is-hover" : ""} ${activeProv === p.id ? "is-sel" : ""}`}
                      onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)} onClick={() => { const c = CITIES.find((c) => c.province === p.id && PROJECTS.some((q) => q.citySlug === c.slug)); if (c) openCity(c.slug); else pick({ kind: "prov", id: p.id }); }} />
                  ))}
                </g>
                <g className="gl-labels">
                  {ov.provs.filter((p) => !ov.cities.some((c) => cityOf(c.slug).province === p.id)).map((p) => (
                    <g key={p.id} transform={`translate(${p.x},${p.y})`} className={`gl-plabel ${provCount[p.id] ? "has" : ""}`}>
                      <g className="gl-pill">
                        {(() => { const n = provCount[p.id] || 0; const w = Math.max(70, p.name.length * 8 + 22) + (n ? 26 : 0); return (<>
                          <rect x={-w / 2} y={-14} width={w} height={28} rx={8} />
                          <text textAnchor="middle" dominantBaseline="middle" x={n ? 12 : 0} y={1}>{p.name}</text>
                          {n > 0 && <><circle cx={-w / 2 + 16} cy={0} r={9} className="gl-badge" /><text x={-w / 2 + 16} y={1} textAnchor="middle" dominantBaseline="middle" className="gl-badge-n">{n}</text></>}
                        </>); })()}
                      </g>
                    </g>
                  ))}
                </g>
                <g>
                  {ov.cities.map((c) => {
                    const city = cityOf(c.slug); const n = PROJECTS.filter((p) => p.citySlug === c.slug).length; const on = sel?.kind === "city" && sel.id === c.slug;
                    return (
                      <g key={c.slug} className={`gl-pin ${on ? "is-sel" : ""}`} transform={`translate(${c.x},${c.y})`} tabIndex={0} role="button" aria-label={`${city.name}: ${n} مشاريع`}
                        onClick={() => openCity(c.slug)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") openCity(c.slug); }}>
                        <circle r="22" className="gl-pulse" />
                        <circle r="13" className="gl-pin-c" />
                        <text y="1" textAnchor="middle" dominantBaseline="middle" className="gl-pin-n">{n}</text>
                        <text y="-22" textAnchor="middle" className="gl-pin-l">{city.name}</text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            )}
            <div className={`gl-tabs ${mode === "ready" ? "is-on" : ""}`} role="tablist" aria-label="المدن">
              <button role="tab" aria-selected={!sel} className={!sel ? "is-on" : ""} onClick={backToGlobe}>الكل</button>
              {CITIES.map((c) => (
                <button key={c.slug} role="tab" aria-selected={sel?.kind === "city" && sel.id === c.slug} className={sel?.kind === "city" && sel.id === c.slug ? "is-on" : ""} onClick={() => openCity(c.slug)}>{c.name}</button>
              ))}
            </div>
            <button className={`gl-regions-btn ${mode === "ready" && !cityView ? "is-on" : ""}`} aria-expanded={regions} aria-controls="gl-regions" onClick={() => setRegions((v) => !v)}>
              <MapPin size={15} /> المناطق <b>{CITIES.length}</b> {regions ? <X size={14} /> : <ChevronDown size={14} />}
            </button>
            <div id="gl-regions" className={`gl-regions ${regions ? "is-open" : ""}`} aria-hidden={!regions}>
              <button className={!sel ? "is-on" : ""} onClick={() => { backToGlobe(); setRegions(false); }}>كل المملكة</button>
              {CITIES.map((c) => {
                const n = PROJECTS.filter((p) => p.citySlug === c.slug).length;
                return (
                  <button key={c.slug} className={sel?.kind === "city" && sel.id === c.slug ? "is-on" : ""} onClick={() => { openCity(c.slug); setRegions(false); }}>
                    <span>{c.name}</span><b>{n}</b>
                  </button>
                );
              })}
            </div>
            <button className={`gl-mini ${cityView ? "is-on" : ""}`} onClick={backToGlobe} aria-label="عرض كل المملكة"><span>السعودية</span></button>
            <p className="gl-credit">خريطة الأرض: <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer">Solar System Scope</a> (CC BY 4.0)</p>
          
          <aside id="gl-drawer" className={`gl-panel ${drawer ? "is-open" : ""}`} aria-live="polite" aria-hidden={!drawer}>
            <div className="gl-panel-head">
              <h3>{sel ? `مشاريع ${selName}` : "جميع المشاريع"}</h3>
              <span className="gl-count">{shown}</span>
              <button className="gl-x" onClick={() => setDrawer(false)} aria-label="إغلاق القائمة"><X size={18} /></button>
            </div>
            {sel && <button className="gl-clear" onClick={() => setSel(null)}><X size={14} /> عرض كل المشاريع</button>}
            <div className="gl-list">
              {groups.length === 0 && <p className="gl-empty">لا توجد مشاريع حالياً في {selName}.</p>}
              {groups.map(({ c, items }) => (
                <div key={c.slug} className="gl-group">
                  <p className="gl-gk"><MapPin size={13} /> {c.name} <b>{items.length}</b></p>
                  <ul>
                    {items.map((p) => (
                      <li key={p.slug}>
                        <img src={warm ? p.image : undefined} alt="" loading="lazy" />
                        <div><strong>{p.title}</strong><span>{p.category}</span></div>
                        <Link href={projectHref(p)} className="gl-go" aria-label={`صفحة ${p.title}`}>عرض المشروع <ArrowRight size={14} style={{ transform: "scaleX(-1)" }} /></Link>
                      </li>
                    ))}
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
