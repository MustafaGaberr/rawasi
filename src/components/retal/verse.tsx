"use client";
import { useState } from "react";
import { Play, X } from "lucide-react";

export function RtVerse() {
  const [open, setOpen] = useState(false);
  return (
    <section className="rt-verse">
      <div className="rt-verse-bg" style={{ backgroundImage: "url(/images/ph9.jpg)" }} />
      <div className="rt-verse-glow" />
      <button className="rt-play" onClick={() => setOpen(true)} aria-label="تشغيل الفيديو التعريفي"><Play size={26} fill="currentColor" /></button>
      <p className="rt-verse-cap">شاهد فيديو الشركة</p>
      {open && (
        <div className="rt-modal" role="dialog" aria-modal="true" onClick={() => setOpen(false)}>
          <button className="rt-modal-x" aria-label="إغلاق"><X size={22} /></button>
          <div className="rt-modal-box" onClick={(e) => e.stopPropagation()}>مكان الفيديو التعريفي (مؤقت)</div>
        </div>
      )}
    </section>
  );
}
