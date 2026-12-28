"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpLeft, LayoutGrid, List, Map, RotateCcw } from "lucide-react";
import { projects } from "@/lib/content";
import { ProjectCard } from "./ui";
import { RawasiSelect } from "./rawasi-select";

const labels = { city: "المدينة", category: "القطاع", type: "نوع المشروع" };
const all = { city: "كل المدن", category: "كل القطاعات", type: "كل الأنواع" };
const keys = ["city", "category", "type"] as const;
const empty = { city: "", category: "", type: "" };

export function ProjectBrowser({
  initialCategory = "",
  initialCity = "",
  initialType = "",
}: {
  initialCategory?: string;
  initialCity?: string;
  initialType?: string;
}) {
  const [values, setValues] = useState({ category: initialCategory, city: initialCity, type: initialType });
  const [list, setList] = useState(false);
  const filtered = projects.filter((p) => keys.every((key) => !values[key] || p[key] === values[key]));
  const activeCount = keys.filter((k) => Boolean(values[k])).length;
  function update(v: typeof values) {
    setValues(v);
    const url = new URL(location.href);
    keys.forEach((k) => {
      if (v[k]) url.searchParams.set(k, v[k]);
      else url.searchParams.delete(k);
    });
    window.history.replaceState(null, "", url);
  }
  return (
    <section className="frame catalogue" aria-label="استكشاف المشاريع">
      <div className="filters">
        {keys.map((k) => (
          <RawasiSelect
            key={k}
            label={labels[k]}
            value={values[k]}
            activeHighlight
            options={[
              { value: "", label: all[k] },
              ...Array.from(new Set(projects.map((p) => p[k]))).map((v) => ({ value: v, label: v })),
            ]}
            onChange={(nextValue) => update({ ...values, [k]: nextValue })}
          />
        ))}
        <button
          type="button"
          className="clear"
          disabled={activeCount === 0}
          onClick={() => update(empty)}
        >
          <RotateCcw size={16} aria-hidden="true" />
          <span>إعادة الضبط</span>
          {activeCount > 0 ? <b className="filter-count">{activeCount}</b> : null}
        </button>
        <Link className="filter-map-link" href="/ar#world">
          <Map size={18} aria-hidden="true" />
          <span>الخريطة</span>
        </Link>
      </div>
      <div className="catalogue-mode">
        <span role="status">
          {filtered.length} من {projects.length} مشاريع
        </span>
        <div className="catalogue-toggle" role="group" aria-label="طريقة العرض">
          <button type="button" aria-label="عرض الشبكة" aria-pressed={!list} onClick={() => setList(false)}>
            <LayoutGrid size={19} aria-hidden="true" />
          </button>
          <button type="button" aria-label="عرض القائمة" aria-pressed={list} onClick={() => setList(true)}>
            <List size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
      {filtered.length ? (
        <div className={list ? "catalogue-list" : "catalogue-grid"}>
          {filtered.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>لا توجد مشاريع تطابق اختياراتك</h2>
          <p>جرّب مدينة أو قطاعًا آخر.</p>
          <button type="button" className="button" onClick={() => update(empty)}>
            عرض كل المشاريع <ArrowUpLeft size={19} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
