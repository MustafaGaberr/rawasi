"use client";
import { media } from "@/lib/content";
import { MediaCard } from "./ui";

export function MediaBrowser() {
  return (
    <section className="container media-browser">
      <div className="results-line" role="status">
        {media.length} مواد إعلامية
      </div>
      <div className="media-grid">
        {media.map((m) => (
          <MediaCard item={m} key={m.id} />
        ))}
      </div>
    </section>
  );
}
