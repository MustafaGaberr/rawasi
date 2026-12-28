"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpLeft } from "lucide-react";
import { SERVICES } from "@/lib/data/rawasi";

const photos = [
  "architecture.jpg",
  "projects/ajdal.jpg",
  "interior.jpg",
  "projects/abyan-north.jpg",
  "hero.webp",
];

export function ServiceList() {
  const [selected, setSelected] = useState(0);
  useEffect(() => {
    const reveal = () => {
      const i = SERVICES.findIndex((s) => "#" + s.slug === location.hash);
      if (i < 0) return;
      setSelected(i);
      requestAnimationFrame(() =>
        document.getElementById(SERVICES[i].slug)?.scrollIntoView({ block: "center" }),
      );
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  const activeIndex = Math.max(0, selected);
  const activeService = SERVICES[activeIndex];
  return (
    <section className="frame service-library">
      <div className="service-photo">
        {photos.map((src, i) => (
          <Image
            src={"/images/" + src}
            alt=""
            key={src}
            sizes="45vw"
            fill
            className={activeIndex % photos.length === i ? "visible" : ""}
          />
        ))}
        <div className="service-photo-caption" aria-live="polite">
          <span>{String(activeIndex + 1).padStart(2, "0")}</span>
          <strong>{activeService.title}</strong>
        </div>
      </div>
      <div>
        {SERVICES.map((s, i) => (
          <article className="service-entry" id={s.slug} key={s.slug}>
            <h2>
              <button
                type="button"
                aria-expanded={selected === i}
                aria-controls={"service-" + i}
                onClick={() => {
                  const next = selected === i ? -1 : i;
                  setSelected(next);
                  history.replaceState(null, "", next < 0 ? location.pathname : "#" + s.slug);
                }}
              >
                <small>{String(i + 1).padStart(2, "0")}</small>
                {s.title}
              </button>
            </h2>
            <div id={"service-" + i} hidden={selected !== i}>
              {s.body.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
              <Link className="line-link" href={"/ar/contact?service=" + s.slug}>
                استفسر عن الخدمة <ArrowUpLeft size={18} />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
