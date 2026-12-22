"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, MapPin, Mouse } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// The two leaves are cut from the same 1600×900 photograph as the facade.
// Measure the hinge in source pixels so every crop uses the same doorway.
const hinge = { x: 587 / 1600, y: 633.5 / 900 };
const unit = (t: number) => Math.min(1, Math.max(0, t));
function ease(t: number) {
  const u = unit(t);
  return u * u * (3 - 2 * u);
}

function usePassage() {
  const track = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = track.current!;
    const stage = section.querySelector<HTMLElement>(".passage")!;
    const wall = stage.querySelector<HTMLElement>(".elevation")!;
    const room = stage.querySelector<HTMLElement>(".interior")!;
    const leaves = stage.querySelectorAll<HTMLElement>(".leaf");
    const outside = stage.querySelector<HTMLElement>(".start-scene")!;
    const inside = stage.querySelector<HTMLElement>(".end-scene")!;
    const ruler = stage.querySelector<HTMLElement>(".ruler i")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = 0,
      progress = 0,
      target = 0,
      active = false;
    let x = 0,
      y = 0,
      w = 0,
      h = 0,
      zoom = 1;
    function draw(p: number) {
      const push = ease((p - 0.03) / 0.88);
      const open = ease((p - 0.11) / 0.47);
      const arrive = ease((p - 0.62) / 0.29);
      const scale = Math.pow(zoom, push);
      wall.style.transform = "translate3d(" + x * push + "px," + y * push + "px,0) scale(" + scale + ")";
      wall.style.visibility = p > 0.87 ? "hidden" : "visible";
      leaves.forEach((leaf) => (leaf.style.opacity = String(1 - ease((open - 0.8) * 5))));
      leaves[0].style.transform = "perspective(" + w * 0.116 + "px) rotateY(" + open * 94 + "deg)";
      leaves[1].style.transform = "perspective(" + w * 0.116 + "px) rotateY(" + -open * 94 + "deg)";
      room.style.transform = "scale(" + (0.65 + 0.41 * push) + ")";
      room.style.opacity = String(0.48 + 0.52 * arrive);
      outside.style.opacity = String(1 - ease(p / 0.28));
      outside.style.transform = "translate3d(0," + -30 * ease(p / 0.3) + "px,0)";
      if (outside.inert !== p > 0.27) outside.inert = p > 0.27;
      inside.style.opacity = String(arrive);
      if (inside.inert !== p < 0.72) inside.inert = p < 0.72;
      inside.style.transform = "translate3d(0," + (1 - arrive) * 40 + "px,0)";
      if (stage.dataset.entered !== String(p > 0.25)) stage.dataset.entered = String(p > 0.25);
      ruler.style.transform = "scaleY(" + (0.08 + p * 0.92) + ")";
    }
    function tick(now: number) {
      frame = 0;
      const dt = last ? Math.min(34, now - last) : 16;
      last = now;
      progress += (target - progress) * (1 - Math.exp(-dt / 68));
      if (Math.abs(target - progress) < 0.00025) progress = target;
      draw(progress);
      if (progress !== target) frame = requestAnimationFrame(tick);
      else last = 0;
    }
    function position() {
      const rect = section.getBoundingClientRect();
      return reduce.matches ? 0 : unit(-rect.top / Math.max(1, rect.height - h));
    }
    function scroll() {
      if (!active || reduce.matches) return;
      target = position();
      if (!frame && target !== progress) frame = requestAnimationFrame(tick);
    }
    function measure() {
      h = stage.offsetHeight;
      const width = stage.offsetWidth;
      const portrait = width / h <= 1.2;
      w = Math.max(width, h * (portrait ? 1.16 : 16 / 9));
      const height = (w * 9) / 16;
      const left = (width - w) * (portrait ? 0.265 : 0.5);
      const top = (h - height) * (portrait ? 0.84 : 0.5);
      Object.assign(wall.style, {
        width: w + "px",
        height: height + "px",
        left: left + "px",
        top: top + "px",
        transformOrigin: hinge.x * 100 + "% " + hinge.y * 100 + "%",
      });
      x = width / 2 - left - w * hinge.x;
      y = h / 2 - top - height * hinge.y;
      zoom = Math.max(width / (w * 0.066), h / (height * 0.126)) * 1.12;
      progress = target = position();
      draw(progress);
    }
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(stage);
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      scroll();
    });
    observer.observe(section);
    reduce.addEventListener("change", measure);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      reduce.removeEventListener("change", measure);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return track;
}

export function RtHero() {
  const track = usePassage();
  const [sketch, setSketch] = useState(false);
  const [interior, setInterior] = useState(false);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const toggle = () => {
      if (!reduced.matches) setInterior(false);
    };
    reduced.addEventListener("change", toggle);
    return () => reduced.removeEventListener("change", toggle);
  }, []);
  function choose(next: "interior" | "drawing" | "facade") {
    setSketch(next === "drawing");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInterior(next === "interior");
    } else if (next === "interior") {
      document.getElementById("lobby")?.scrollIntoView({ behavior: "smooth" });
    }
  }
  return (
    <section className="journey" ref={track} aria-label="جولة رواسي المعمارية">
      <div className="passage" data-sketch={sketch} data-room={interior}>
        <div className="interior" aria-hidden="true">
          <Image src="/images/interior.jpg" sizes="100vw" unoptimized fill alt="" />
        </div>
        <div className="elevation" aria-hidden="true">
          <Image className="wall" src="/images/tour/facade.webp" priority unoptimized fill alt="" />
          <Image className="dusk" src="/images/tour/evening.webp" unoptimized fill alt="" />
          {[0, 1].map((n) => (
            <div className={"leaf door-" + n} key={n}>
              <Image src={"/images/tour/door" + n + ".png"} fill unoptimized alt="" />
            </div>
          ))}
          <div className="draft">
            <Image src="/images/tour/drawing.webp" unoptimized fill alt="" />
            <svg viewBox="0 0 1600 900" fill="none" stroke="currentColor">
              <path d="M200 169H494L540 254V510M290 115V795M495 145V515M215 511H1221M538 264H702V276H866V264H924V511M1219 482V770M193 723H1331M100 751H1510" />
              <path
                d="M332 733V213H458V733M708 521V354H865V521M983 570H1197V720M524 719V609A63 63 0 0 1 650 609V719"
                strokeWidth="2"
              />
              <path d="M260 142H515M252 169V723M242 179L262 159M242 733L262 713M279 153L303 132M484 153L507 132M526 239H945M513 251L538 225M912 251L937 225" />
            </svg>
          </div>
        </div>
        <div className="shade" />
        <div className="frame scene start-scene">
          <div className="tour-copy">
            <p className="eyeline">
              رواسي العقارية <span /> منذ 2007
            </p>
            <h1 aria-label="ثبات الجذور واتساع الرؤية">
              <strong>ثبات الجذور</strong>
              <span>واتساع الرؤية</span>
            </h1>
            <Link className="tour-action" href="/ar/projects">
              استكشف مشاريعنا <ArrowUpLeft size={21} />
            </Link>
          </div>
          <div className="scene-card">
            <Link href="/ar/projects/abyan-north">
              <MapPin size={17} />
              أبيان نورث، جدة
              <ArrowUpLeft size={19} />
            </Link>
            <div className="storyboard" role="group" aria-label="مشاهد الجولة">
              <button
                onClick={() => choose("facade")}
                aria-pressed={!sketch && !interior}
                aria-label="واجهة أبيان نورث"
              >
                <Image src="/images/tour/small.webp" width={115} height={74} alt="" unoptimized />
                <span>الواجهة</span>
              </button>
              <button onClick={() => choose("drawing")} aria-pressed={sketch} aria-label="الرسم المعماري">
                <Image src="/images/tour/drawing.webp" width={115} height={74} alt="" unoptimized />
                <span>الرسم</span>
              </button>
              <button
                onClick={() => choose("interior")}
                aria-pressed={interior}
                aria-label="تصور داخلي توضيحي"
              >
                <Image src="/images/interior.jpg" width={115} height={74} alt="" />
                <span>الداخل</span>
              </button>
            </div>
          </div>
          <a className="enter" aria-label="الدخول إلى المشهد الداخلي" href="#lobby">
            <Mouse size={21} />
            <span>مرّر للدخول</span>
            <ArrowDown size={16} />
          </a>
        </div>
        <div className="frame scene end-scene" inert>
          <button className="back-door" onClick={() => track.current?.scrollIntoView({ behavior: "smooth" })}>
            <ArrowDown size={16} />
            العودة للواجهة
          </button>
          <div className="tour-copy">
            <p className="eyeline">التطوير السكني</p>
            <h2>
              من واجهة البيت
              <br />
              إلى تفاصيله
            </h2>
            <Link className="tour-action" href="/ar/projects?category=سكني">
              مشاريعنا السكنية <ArrowUpLeft size={20} />
            </Link>
          </div>
          <small>تصوّر داخلي توضيحي</small>
          <a className="enter" aria-label="تابع إلى المشاريع" href="#portfolio">
            تابع للمشاريع <ArrowDown size={18} />
          </a>
        </div>
        <div className="ruler" aria-hidden="true">
          <span>01</span>
          <b>
            <i />
          </b>
          <span>02</span>
        </div>
      </div>
      <div id="lobby" />
    </section>
  );
}
