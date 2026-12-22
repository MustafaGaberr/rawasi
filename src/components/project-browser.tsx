"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpLeft, LayoutGrid, List, Map, RotateCcw } from "lucide-react";
import { projects } from "@/lib/content";
import { ProjectCard } from "./ui";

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
          <label key={k}>
            {labels[k]}
            <select
              aria-label={labels[k]}
              value={values[k]}
              onChange={(e) => update({ ...values, [k]: e.target.value })}
            >
              <option value="">{all[k]}</option>
              {Array.from(new Set(projects.map((p) => p[k]))).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
        <button className="clear" onClick={() => update(empty)}>
          <RotateCcw size={16} />
          إعادة الضبط
        </button>
        <Link className="line-link" href="/ar#world">
          <Map size={18} />
          الخريطة
        </Link>
      </div>
      <div className="catalogue-mode">
        <span role="status">
          {filtered.length} من {projects.length} مشاريع
        </span>
        <button aria-label="عرض الشبكة" aria-pressed={!list} onClick={() => setList(false)}>
          <LayoutGrid size={20} />
        </button>
        <button aria-label="عرض القائمة" aria-pressed={list} onClick={() => setList(true)}>
          <List size={22} />
        </button>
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
          <button className="line-link" onClick={() => update(empty)}>
            عرض كل المشاريع <ArrowUpLeft />
          </button>
        </div>
      )}
    </section>
  );
}
