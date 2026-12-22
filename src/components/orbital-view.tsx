"use client";

import { useEffect, useRef, useState } from "react";
import { Orbit, RotateCcw } from "lucide-react";
import type { City } from "@/lib/projects";

const vertex = `
varying vec2 screen;
void main(){
  screen=position.xy;
  gl_Position=vec4(position.xy,0.,1.);
}`;

// Orthographic ray/sphere intersection. Work in the same longitude and latitude
// as the project pins. The light stays on the horizon while the camera moves.
const fragment = `
precision highp float;
uniform sampler2D earth;
uniform vec2 aspect;
uniform mat3 basis;
uniform float radius;
uniform float arrival;
varying vec2 screen;
void main(){
  vec2 p=screen*aspect/radius;
  float r=length(p);
  if(r>1.35) discard;
  vec3 ice=vec3(.27,.78,.96);
  vec3 sun=normalize(vec3(-.67,.68,.32));
  float rim=max(dot(normalize(vec2(-.58,.8)),p),0.);
  if(r>1.){
    float outer=exp(-max(0.,r-1.)*22.);
    gl_FragColor=vec4(ice,outer*(.17+.68*rim));
    return;
  }
  vec3 normal=vec3(p,sqrt(max(0.,1.-r*r)));
  vec3 loc=basis*normal;
  vec2 uv=vec2(.5+atan(loc.x,loc.z)/6.283185, .5+asin(clamp(loc.y,-1.,1.))/3.14159265);
  vec3 tex=texture2D(earth,uv).rgb;
  float key=dot(normal,sun);
  float light=smoothstep(-.25,.9,key);
  float night=smoothstep(.23,.65,tex.r);
  vec3 c=tex*(.38+light*1.22+arrival*.14);
  c+=night*vec3(1.32,.82,.32)*(1.-light*.4)*(1.-arrival);
  c=mix(c,vec3(.03,.115,.17)+tex*.36,arrival*.74);
  c+=vec3(.14,.33,.45)*pow(max(0.,key),6.);
  c+=ice*pow(1.-normal.z,3.)*(.37+1.05*rim);
  c+=vec3(.66,.89,1.)*pow(1.-normal.z,12.)*(.42+1.2*rim);
  gl_FragColor=vec4(c,1.);
}`;

const smooth = (v: number) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};
type Flight = (to: "space" | "country" | "city", city?: City, done?: () => void) => void;

export function OrbitalView({ city, visit }: { city: City; visit: React.MutableRefObject<Flight | null> }) {
  const surface = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"space" | "country" | "city">("country");
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    const el = surface.current!;
    const field = el.closest<HTMLElement>(".map-field")!;
    const atlas = field.closest<HTMLElement>(".atlas")!;
    let cancelled = false,
      cleanup = () => {};
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const fallback = () => {
      field.removeAttribute("data-flight");
      setAvailable(false);
      visit.current = null;
    };
    const run = async () => {
      const THREE = await import("three");
      if (cancelled) return;
      const textureImage = new Image();
      textureImage.src = "/images/tour/orbit.webp";
      await textureImage.decode();
      const tex = new THREE.Texture(textureImage);
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      if (cancelled) {
        tex.dispose();
        return;
      }
      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
        premultipliedAlpha: false,
      });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5, 1560 / Math.max(1, el.clientWidth)));
      el.appendChild(renderer.domElement);
      tex.wrapS = THREE.RepeatWrapping;
      const uniforms = {
        earth: { value: tex },
        basis: { value: new THREE.Matrix3() },
        aspect: { value: new THREE.Vector2() },
        radius: { value: 1 },
        arrival: { value: 0 },
      };
      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      const geo = new THREE.PlaneGeometry(2, 2);
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const scene = new THREE.Scene();
      const plane = new THREE.Mesh(geo, material);
      plane.frustumCulled = false;
      scene.add(plane);
      let current = { lon: -37, lat: 13, r: 0.74 },
        start = 0,
        raf = 0,
        wait = 0,
        going = false,
        visible = false,
        elapsed = 0,
        played = false;
      const country = { lon: 45.1, lat: 24.25, r: 4.91 };
      const render = () => {
        const lon = (current.lon * Math.PI) / 180,
          lat = (current.lat * Math.PI) / 180;
        const a = Math.cos(lon),
          b = Math.sin(lon),
          c = Math.cos(lat),
          d = Math.sin(lat);
        uniforms.basis.value.set(a, -b * d, b * c, 0, c, d, -b, -a * d, a * c);
        uniforms.radius.value = current.r;
        uniforms.arrival.value = smooth((current.r - 1) / 3);
        renderer.render(scene, camera);
      };
      const resize = () => {
        if (!el.clientWidth || !el.clientHeight) return;
        renderer.setSize(el.clientWidth, el.clientHeight, false);
        const size = Math.min(el.clientWidth, el.clientHeight);
        uniforms.aspect.value.set(el.clientWidth / size, el.clientHeight / size);
        render();
      };
      let update = (t: number) => {
        void t;
      };
      const tick = (now: number) => {
        if (!going || !visible || cancelled) return;
        // Resume after a delayed frame without jumping ahead through a whole camera move.
        if (start) elapsed += Math.min(32, now - start);
        start = now;
        update(elapsed);
        if (going) raf = requestAnimationFrame(tick);
      };
      const fly: Flight = (to, destination, done) => {
        cancelAnimationFrame(raf);
        clearTimeout(wait);
        played = true;
        const from = { ...current };
        const end =
          to === "country"
            ? country
            : to === "space"
              ? { lon: -37, lat: 13, r: 0.74 }
              : { lon: destination!.lon, lat: destination!.lat, r: 15 };
        const duration = reduce.matches
          ? 0
          : to === "space"
            ? 1200
            : to === "city"
              ? 940
              : from.r > 2
                ? 880
                : 3650;
        const delay = to === "country" && from.r < 1 && !reduce.matches ? 230 : 0;
        going = true;
        elapsed = 0;
        start = 0;
        field.dataset.flight = to === "city" ? "city" : "space";
        setPhase(to === "country" ? "space" : to);
        update = (time) => {
          const t = duration ? Math.min(1, Math.max(0, (time - delay) / duration)) : 1;
          const longTrip = to === "country" && from.r < 1;
          const turn = smooth(t * (longTrip ? 1.42 : 1));
          const zoom = longTrip ? smooth((t - 0.16) / 0.84) : smooth(t);
          current = {
            lon: from.lon + (end.lon - from.lon) * turn,
            lat: from.lat + (end.lat - from.lat) * turn,
            r: from.r * Math.pow(end.r / from.r, zoom),
          };
          if (longTrip && t > 0.78 && field.dataset.flight !== "approach") field.dataset.flight = "approach";
          render();
          if (t >= 1) {
            going = false;
            field.dataset.flight = to;
            setPhase(to);
            if (to === "space" && !reduce.matches) wait = window.setTimeout(() => fly("country"), 560);
            done?.();
          }
        };
        if (!duration || (to === "city" && !visible)) update(delay + duration);
        else if (visible) raf = requestAnimationFrame(tick);
      };
      await renderer.compileAsync(scene, camera);
      if (cancelled) {
        tex.dispose();
        geo.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        return;
      }
      renderer.initTexture(tex);
      visit.current = fly;
      resize();
      setAvailable(true);
      if (!reduce.matches) {
        field.dataset.flight = "space";
        setPhase("space");
      } else fly("country");
      const io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.intersectionRatio > 0.18;
          if (!visible) {
            cancelAnimationFrame(raf);
            start = 0;
            return;
          }
          if (!played) fly("country");
          else if (going) {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(tick);
          }
        },
        { threshold: 0.21 },
      );
      io.observe(atlas);
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      const change = () => fly("country");
      reduce.addEventListener("change", change);
      cleanup = () => {
        cancelAnimationFrame(raf);
        clearTimeout(wait);
        io.disconnect();
        ro.disconnect();
        reduce.removeEventListener("change", change);
        visit.current = null;
        tex.dispose();
        geo.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };
    let started = false;
    const warm = () => {
      if (started || cancelled) return;
      started = true;
      run().catch(() => {
        if (!cancelled) fallback();
      });
    };
    const idle = window.setTimeout(warm, 1050);
    const vicinity = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          vicinity.disconnect();
          warm();
        }
      },
      { rootMargin: "900px" },
    );
    vicinity.observe(atlas);
    return () => {
      cancelled = true;
      clearTimeout(idle);
      vicinity.disconnect();
      cleanup();
    };
  }, [visit]);
  return (
    <>
      <div className="space" aria-hidden="true" ref={surface} />
      {available && (
        <button
          className="open-globe"
          onClick={() => visit.current?.(phase === "country" ? "space" : "country", city)}
        >
          {phase === "country" ? (
            <>
              <RotateCcw size={17} />
              من الفضاء
            </>
          ) : (
            <>
              <Orbit size={18} />
              عرض المملكة
            </>
          )}
        </button>
      )}
    </>
  );
}
