"use client";
import { useState } from "react";
import { media, type MediaCategory } from "@/lib/content";
import { MediaCard } from "./ui";
export function MediaBrowser() {
  const [category, setCategory] = useState<MediaCategory | "">("");
  const filtered = media.filter((m) => !category || m.category === category);
  return (
    <section className="container media-browser">
      <div className="media-tabs" aria-label="تصفية المحتوى">
        {["", "مقالات", "أخبار", "صور", "فيديو"].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => setCategory(c as MediaCategory | "")}
          >
            {c || "كل المحتوى"}
          </button>
        ))}
      </div>
      <p className="source-note">
        عناوين ونصوص تجريبية لعرض التصميم، وليست أخبارًا منشورة أو تغطية صحفية
        فعلية.
      </p>
      <div className="results-line" role="status">
        {filtered.length} مواد توضيحية
      </div>
      <div className="media-grid">
        {filtered.map((m) => (
          <MediaCard item={m} key={m.id} />
        ))}
      </div>
    </section>
  );
}
