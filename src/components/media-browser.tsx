"use client";
import { media } from "@/lib/content";
import { MediaCard } from "./ui";

export function MediaBrowser() {
  return (
    <section className="container media-browser">
      <div className="results-line" role="status">
        أخبار سابقة
      </div>
      <div className="media-grid">
        {media.slice(1).map((m) => (
          <MediaCard item={m} key={m.id} />
        ))}
      </div>
    </section>
  );
}
