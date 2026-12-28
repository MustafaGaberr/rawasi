"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { useRef, useState } from "react";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  function step(delta: number) {
    setCurrent((i) => (i + delta + images.length) % images.length);
  }
  return (
    <>
      <div className="photos">
        {images.map((src, i) => (
          <button
            type="button"
            key={src}
            onClick={() => {
              setCurrent(i);
              modal.current?.showModal();
            }}
            aria-label={"تكبير صورة " + (i + 1) + " من " + title}
          >
            <Image src={src} alt={title} fill sizes={i === 0 ? "90vw" : "45vw"} />
            <span className="view-mark">
              <Expand size={20} />
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={modal}
        className="viewer"
        aria-label={title}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(1);
          if (e.key === "ArrowRight") step(-1);
        }}
        onClick={(e) => {
          if (e.target === modal.current) modal.current?.close();
        }}
      >
        <button type="button" className="exit-viewer" aria-label="إغلاق المعرض" onClick={() => modal.current?.close()}>
          <X />
        </button>
        <div className="viewer-image">
          <Image key={current} src={images[current]} fill sizes="100vw" unoptimized alt={title} />
        </div>
        <div className="stage-caption">
          <span aria-live="polite">
            {title} · {current + 1} من {images.length}
          </span>
          {images.length > 1 && (
            <div className="stepper">
              <button type="button" aria-label="الصورة السابقة" onClick={() => step(-1)}>
                <ArrowRight />
              </button>
              <button type="button" aria-label="الصورة التالية" onClick={() => step(1)}>
                <ArrowLeft />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
