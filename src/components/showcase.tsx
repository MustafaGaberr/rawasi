"use client";

import { useState } from "react";
import { ArrowUpLeft, ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/content";

export function Showcase() {
  const [index, setIndex] = useState(0);
  const current = projects[index];
  const change = (by: number) => setIndex((n) => (n + by + projects.length) % projects.length);
  return (
    <div className="showcase">
      <div className="inventory" aria-label="اختر مشروعًا" role="group">
        {projects.map((project, i) => (
          <button
            key={project.slug}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            onMouseEnter={(e) => {
              if (e.buttons === 0 && matchMedia("(hover:hover)").matches) setIndex(i);
            }}
          >
            <small dir="ltr">0{i + 1}</small>
            <span>{project.title}</span>
            <span>{project.city}</span>
            <ArrowLeft size={24} />
          </button>
        ))}
      </div>
      <div className="showcase-stage">
        <Link
          className="showcase-frame"
          href={"/ar/projects/" + current.slug}
          aria-label={"عرض " + current.title}
        >
          {projects.map((p, i) => (
            <Image
              key={p.slug}
              src={p.image}
              alt=""
              fill
              sizes="(max-width:800px) 100vw, 54vw"
              className={i === index ? "visible" : ""}
            />
          ))}
          <span className="view-mark">
            <ArrowUpLeft />
          </span>
        </Link>
        <div className="stage-caption">
          <Link href={"/ar/projects/" + current.slug} aria-live="polite">
            <strong>{current.title}</strong>
            <span>
              <MapPin size={16} />
              {current.city} · {current.type}
            </span>
          </Link>
          <div className="stepper">
            <button onClick={() => change(-1)} aria-label="المشروع السابق">
              <ArrowRight />
            </button>
            <button onClick={() => change(1)} aria-label="المشروع التالي">
              <ArrowLeft />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
