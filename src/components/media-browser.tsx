"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { ARTICLES } from "@/lib/articles";
import { media } from "@/lib/content";
import { MediaCard } from "./ui";

const dateBySlug = new Map(ARTICLES.map((a) => [a.slug, a.date]));

export function MediaBrowser() {
  const [year, setYear] = useState("all");
  const [query, setQuery] = useState("");

  const years = useMemo(() => {
    const unique = new Set<string>();
    media.forEach((m) => {
      const d = dateBySlug.get(m.id);
      if (d) unique.add(d.slice(0, 4));
    });
    return Array.from(unique).sort((a, b) => Number(b) - Number(a));
  }, []);

  const trimmed = query.trim();
  const isFiltering = year !== "all" || trimmed.length > 0;
  const sourcePool = isFiltering ? media : media.slice(1);

  const filtered = useMemo(() => {
    const q = trimmed.toLowerCase();
    return sourcePool.filter((m) => {
      const itemYear = dateBySlug.get(m.id)?.slice(0, 4) ?? "";
      const matchYear = year === "all" || itemYear === year;
      const matchQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q);
      return matchYear && matchQuery;
    });
  }, [sourcePool, year, trimmed]);

  function resetFilters() {
    setYear("all");
    setQuery("");
  }

  return (
    <section className="container media-browser" aria-label="أرشيف المركز الإعلامي">
      <div className="results-line">
        <h2>{isFiltering ? "نتائج البحث" : "أخبار سابقة"}</h2>
        <span className="media-count" role="status">
          {filtered.length} من {sourcePool.length} أخبار
        </span>
      </div>
      <div className="media-toolbar">
        <div className="media-year-tabs" role="group" aria-label="تصفية حسب السنة">
          <button
            type="button"
            className="media-year-pill"
            aria-pressed={year === "all"}
            onClick={() => setYear("all")}
          >
            الكل
          </button>
          {years.map((y) => (
            <button
              key={y}
              type="button"
              className="media-year-pill"
              aria-pressed={year === y}
              onClick={() => setYear(y)}
            >
              {y}
            </button>
          ))}
        </div>
        <label className="media-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في أخبار رواسي..."
            aria-label="ابحث في أخبار رواسي"
          />
          {query ? (
            <button
              type="button"
              className="media-search-clear"
              aria-label="مسح البحث"
              onClick={() => setQuery("")}
            >
              <X size={16} aria-hidden="true" />
            </button>
          ) : null}
        </label>
      </div>
      {filtered.length ? (
        <div className="media-grid">
          {filtered.map((m) => (
            <MediaCard item={m} key={m.id} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>لا توجد أخبار مطابقة</h3>
          <p>جرّب كلمة بحث أخرى أو اعرض كل السنوات.</p>
          <button type="button" className="button" onClick={resetFilters}>
            عرض كل الأخبار
          </button>
        </div>
      )}
    </section>
  );
}
