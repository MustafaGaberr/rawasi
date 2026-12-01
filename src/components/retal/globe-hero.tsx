"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X, MapPin, Globe2 } from "lucide-react";
import { SA_PROV, SA_VIEW, saProject } from "@/lib/sa-geo";
import { projectHref, type City, type Project } from "@/lib/projects";

type Mode = "loading" | "globe" | "flying" | "map" | "back";
type Api = { fly: () => void; back: () => void } | null;

const SAUDI = { lat: 24.2, lon: 44.6 };
const AUTO_FLY_MS = 5200;

export function GlobeHero({ cities: CITIES, projects: PROJECTS }: { cities: City[]; projects: Project[] }) {
  const projectsIn = (slug: string) => PROJECTS.filter((p) => p.citySlug === slug);
  const mount = useRef<HTMLDivElement>(null);
  const api = useRef<Api>(null);
  const [mode, setMode] = useState<Mode>("loading");
  const [pct, setPct] = useState(0);
  const [failed, setFailed] = useState(false);
  const [city, setCity] = useState<string | null>(null);
  const [hoverProv, setHoverProv] = useState<string | null>(null);
  const modeRef = useRef<Mode>("loading");
  const setM = useCallback((m: Mode) => { modeRef.current = m; setMode(m); }, []);

  useEffect(() => {
    let disposed = false;
    let raf = 0;
    let cleanup = () => {};
    (async () => {
      const el = mount.current; if (!el) return;
      const THREE = await import("three");
      const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
      const { SA_RINGS } = await import("@/lib/sa-geo");
      if (disposed) return;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

      let renderer: import("three").WebGLRenderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
      catch { setFailed(true); setM("map"); return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);
      renderer.domElement.className = "gl-canvas";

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
      const tex = (f: string, srgb = true) => { const t = tl.load(`/globe/${f}`); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
      const day = tex("earth_atmos_2048.jpg"), nrm = tex("earth_normal_2048.jpg", false), spec = tex("earth_specular_2048.jpg", false), cloudT = tex("earth_clouds_1024.png");

      const earth = new THREE.Group(); scene.add(earth);
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), new THREE.MeshPhongMaterial({
        map: day, normalMap: nrm, normalScale: new THREE.Vector2(0.6, 0.6), specularMap: spec, specular: new THREE.Color(0x335577), shininess: 14,
      }));
      earth.add(sphere);
      const clouds = new THREE.Mesh(new THREE.SphereGeometry(R * 1.008, 96, 64), new THREE.MeshLambertMaterial({ map: cloudT, transparent: true, opacity: 0.38, depthWrite: false }));
      earth.add(clouds);
      // atmosphere
      const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.14, 96, 64), new THREE.ShaderMaterial({
        transparent: true, side: THREE.BackSide, depthWrite: false,
        vertexShader: "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "varying vec3 n;void main(){float i=pow(0.62-dot(n,vec3(0,0,1.)),3.);gl_FragColor=vec4(.42,.68,.95,clamp(i*0.9,0.,.55));}",
      }));
      scene.add(atmo);
      // saudi outline + city pins on globe
      const lineMat = new THREE.LineBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 1 });
      SA_RINGS.forEach((ring) => {
        const g = new THREE.BufferGeometry().setFromPoints(ring.map(([lo, la]) => toVec(la, lo, R * 1.003)));
        earth.add(new THREE.LineLoop(g, lineMat));
      });
      const pinGeo = new THREE.SphereGeometry(0.012, 16, 16), pinMat = new THREE.MeshBasicMaterial({ color: 0xffd36b });
      const rings: import("three").Mesh[] = [];
      CITIES.forEach((c) => {
        const p = new THREE.Mesh(pinGeo, pinMat); p.position.copy(toVec(c.lat, c.lon, R * 1.006)); earth.add(p);
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.012, 0.016, 32), new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
        ring.position.copy(p.position); ring.lookAt(p.position.clone().multiplyScalar(2)); earth.add(ring); rings.push(ring);
      });
      // lights + stars
      scene.add(new THREE.AmbientLight(0xdde8f5, 1.5));
      const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-3, 1.6, 4); scene.add(sun);
      const stars = new THREE.Object3D();

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enablePan = false; controls.enableZoom = false; controls.enableDamping = true; controls.dampingFactor = 0.06;
      controls.rotateSpeed = 0.55; controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.9;
      const startDir = toVec(18, 20).normalize(); // Africa/Europe side, spin toward Arabia
      camera.position.copy(startDir.multiplyScalar(4.1));
      controls.update();

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      };
      resize(); const ro = new ResizeObserver(resize); ro.observe(el);

      // layout offset: globe sits left of the text block on wide screens
      const offsetFor = () => (el.clientWidth / el.clientHeight > 1.25 ? -0.62 : 0);
      let offset = offsetFor(), offsetTarget = offset;

      // fly animation
      type Anim = { t0: number; d: number; from: import("three").Vector3; to: import("three").Vector3; r0: number; r1: number; o0: number; o1: number; done: () => void } | null;
      let anim: Anim = null;
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const startAnim = (dirTo: import("three").Vector3, r1: number, o1: number, d: number, done: () => void) => {
        const from = camera.position.clone().normalize();
        anim = { t0: performance.now(), d, from, to: dirTo.clone().normalize(), r0: camera.position.length(), r1, o0: offset, o1, done };
        controls.autoRotate = false; controls.enabled = false;
      };
      let flyStarted = 0;
      api.current = {
        fly: () => {
          if (modeRef.current !== "globe") return;
          setM("flying"); flyStarted = performance.now();
          startAnim(toVec(SAUDI.lat, SAUDI.lon), 1.55, 0, reduce ? 10 : 3400, () => setM("map"));
        },
        back: () => {
          if (modeRef.current !== "map") return;
          setM("back");
          startAnim(camera.position.clone().normalize(), 4.1, offsetFor(), reduce ? 10 : 2200, () => { controls.enabled = true; controls.autoRotate = !reduce; setM("globe"); });
        },
      };

      // visibility pause
      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
      io.observe(el);

      let loaded = false;
      mgr.onLoad = () => { loaded = true; setPct(100); setTimeout(() => { if (!disposed && modeRef.current === "loading") setM("globe"); }, 450); };

      let userTouched = false;
      controls.addEventListener("start", () => { userTouched = true; });
      let globeSince = 0;

      const clock = new THREE.Clock();
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!visible) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        if (anim) {
          const k = Math.min(1, (performance.now() - anim.t0) / anim.d), e = ease(k);
          const dir = new THREE.Vector3().copy(anim.from).lerp(anim.to, e).normalize();
          const r = anim.r0 + (anim.r1 - anim.r0) * e;
          camera.position.copy(dir.multiplyScalar(r)); camera.lookAt(0, 0, 0);
          offset = anim.o0 + (anim.o1 - anim.o0) * e;
          if (k >= 1) { const d = anim.done; anim = null; controls.update(); d(); }
        } else {
          offset += (offsetTarget - offset) * 0.08;
          controls.update();
        }
        const rightV = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(offset);
        earth.position.copy(rightV); atmo.position.copy(rightV);
        clouds.rotation.y += dt * 0.012;
        rings.forEach((rg, i) => { const s = 1 + ((performance.now() / 900 + i * 0.3) % 1) * 1.1; rg.scale.setScalar(s); (rg.material as import("three").MeshBasicMaterial).opacity = 1 - ((performance.now() / 900 + i * 0.3) % 1); });
        stars.rotation.y += dt * 0.004;
        // auto fly after a few seconds of spinning
        if (modeRef.current === "globe" && loaded) {
          if (!globeSince) globeSince = performance.now();
          if (!userTouched && performance.now() - globeSince > AUTO_FLY_MS) api.current?.fly();
        } else globeSince = 0;
        renderer.render(scene, camera);
      };
      loop();
      void flyStarted;

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); controls.dispose();
        scene.traverse((o) => { const m = o as import("three").Mesh; m.geometry?.dispose?.(); const mat = m.material as import("three").Material | undefined; mat?.dispose?.(); });
        [day, nrm, spec, cloudT].forEach((t) => t.dispose());
        renderer.dispose(); renderer.domElement.remove();
      };
      void offsetTarget;
    })().catch(() => { setFailed(true); setM("map"); });
    return () => { disposed = true; cleanup(); };
  }, [setM, CITIES]);

  const counts = (cs: string) => projectsIn(cs).length;
  const provCount: Record<string, number> = {};
  CITIES.forEach((c) => { provCount[c.province] = (provCount[c.province] || 0) + counts(c.slug); });
  const cur = city ? CITIES.find((c) => c.slug === city) : null;
  const showMap = mode === "map" || mode === "flying" || mode === "back";

  return (
    <section className={`gl gl--${mode}`} aria-label="مجتمعات رواسي على الخريطة">
      <div className="gl-canvas-wrap" ref={mount} />

      {/* intro copy over the globe */}
      <div className="gl-copy">
        <p className="rt-eyebrow rt-eyebrow--light">مجتمعات رواسي</p>
        <h1>مشاريع في <em>قلب المملكة</em><br />على كرة واحدة</h1>
        <p>اسحب الكرة لاستكشافها، ثم ادخل إلى خريطة المملكة لتختار المدينة والمشروع.</p>
        <button className="gl-cta" onClick={() => api.current?.fly()} disabled={mode !== "globe"}>
          استكشف المشاريع <ArrowLeft size={16} />
        </button>
      </div>

      {/* loader */}
      <div className={`gl-loader ${mode === "loading" ? "is-on" : ""}`} aria-hidden={mode !== "loading"}>
        <div className="gl-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" className="gl-ring-bg" /><circle cx="50" cy="50" r="44" className="gl-ring-fg" style={{ strokeDashoffset: 276 - (276 * pct) / 100 }} /></svg><span>{pct}%</span></div>
        <p>جارٍ تحميل الكرة الأرضية</p>
      </div>

      {/* saudi map overlay */}
      <div className={`gl-map ${showMap ? "is-on" : ""} ${mode === "map" ? "is-ready" : ""}`}>
        <button className="gl-back" onClick={() => { setCity(null); api.current?.back(); }} disabled={mode !== "map"} hidden={failed}>
          <Globe2 size={15} /> العودة إلى الكرة الأرضية
        </button>
        <svg className="gl-sa" viewBox={`-20 -20 ${SA_VIEW.w + 40} ${SA_VIEW.h + 40}`} preserveAspectRatio="xMidYMid meet" role="group" aria-label="خريطة المملكة العربية السعودية">
          <g>
            {SA_PROV.map((p) => (
              <path key={p.id} d={p.d} className={`gl-prov ${provCount[p.id] ? "has" : ""} ${hoverProv === p.id ? "is-hover" : ""} ${cur?.province === p.id ? "is-sel" : ""}`}
                onMouseEnter={() => setHoverProv(p.id)} onMouseLeave={() => setHoverProv(null)} />
            ))}
          </g>
          <g className="gl-labels">
            {SA_PROV.map((p) => (
              <text key={p.id} x={p.c[0]} y={p.c[1]} textAnchor="middle" className={`gl-plabel ${provCount[p.id] ? "has" : ""}`}>{p.name}</text>
            ))}
          </g>
          <g>
            {CITIES.map((c) => {
              const [x, y] = saProject(c.lon, c.lat); const n = counts(c.slug); const on = city === c.slug;
              return (
                <g key={c.slug} className={`gl-pin ${on ? "is-sel" : ""}`} transform={`translate(${x},${y})`} tabIndex={0} role="button" aria-label={`${c.name}: ${n} مشاريع`}
                  onClick={() => setCity(on ? null : c.slug)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setCity(on ? null : c.slug); }}>
                  <circle r="26" className="gl-pulse" />
                  <circle r="19" className="gl-pin-c" />
                  <text y="1" textAnchor="middle" dominantBaseline="middle" className="gl-pin-n">{n}</text>
                  <text y="-30" textAnchor="middle" className="gl-pin-l">{c.name}</text>
                </g>
              );
            })}
          </g>
        </svg>

        <aside className={`gl-panel ${cur ? "is-open" : ""}`} aria-live="polite">
          {cur && (
            <>
              <button className="gl-panel-x" onClick={() => setCity(null)} aria-label="إغلاق"><X size={16} /></button>
              <p className="gl-panel-k"><MapPin size={14} /> {cur.name} · {projectsIn(cur.slug).length} مشاريع</p>
              <h3>مشاريع {cur.name}</h3>
              {cur.placeholder && <p className="gl-panel-note">المدينة مؤقتة لحين اعتماد موقع المشروع.</p>}
              <ul>
                {projectsIn(cur.slug).map((p) => (
                  <li key={p.slug}>
                    <img src={p.image} alt="" />
                    <div><strong>{p.title}</strong><span>{p.category} · {p.type}</span></div>
                    <Link href={projectHref(p)} className="gl-go" aria-label={`صفحة ${p.title}`}>عرض المشروع <ArrowRight size={14} style={{ transform: "scaleX(-1)" }} /></Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          {!cur && <p className="gl-panel-hint">اضغط على أي مدينة على الخريطة لعرض مشاريعها. الأرقام تعبر عن عدد المشاريع. ({PROJECTS.length} مشاريع في {CITIES.length} مدن)</p>}
        </aside>
      </div>
    </section>
  );
}
