"use client";
import { useState } from "react";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { projects } from "@/lib/content";
import { ProjectCard } from "./ui";
export function ProjectBrowser({
  initialCategory = "",
}: {
  initialCategory?: string;
}) {
  const [city, setCity] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [type, setType] = useState("");
  const filtered = projects.filter(
    (p) =>
      (!city || p.city === city) &&
      (!category || p.category === category) &&
      (!type || p.type === type),
  );
  function clear() {
    setCity("");
    setCategory("");
    setType("");
  }
  return (
    <div className="container portfolio-browser">
      <div className="filter-bar">
        <span className="filter-heading">
          <SlidersHorizontal size={20} aria-hidden="true" />
          اكتشف وجهتك
        </span>
        <label>
          المدينة
          <select
            aria-label="المدينة"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="">كل المدن</option>
            <option>جدة</option>
            <option>الرياض</option>
            <option>بانتظار الاعتماد</option>
          </select>
        </label>
        <label>
          القطاع
          <select
            aria-label="القطاع"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">كل القطاعات</option>
            {["سكني", "متعدد الاستخدامات", "صناعي", "لوجستي"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          نوع المشروع
          <select
            aria-label="نوع المشروع"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">كل الأنواع</option>
            {["مخططات أراضٍ", "مجتمعات سكنية", "تطوير استثماري"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <button className="reset-button" onClick={clear}>
          <RotateCcw size={17} aria-hidden="true" />
          إعادة الضبط
        </button>
      </div>
      <div className="results-line">
        <span role="status">{filtered.length} مشاريع ضمن العرض</span>
        <span>أسماء وتصنيفات واردة في المحتوى المقدم</span>
      </div>
      {filtered.length ? (
        <div className="portfolio-grid">
          {filtered.map((p) => (
            <ProjectCard project={p} key={p.slug} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>لا توجد مشاريع تطابق اختياراتك</h2>
          <p>جرّب مدينة أو قطاعًا آخر للوصول إلى المشاريع.</p>
          <button className="button" onClick={clear}>
            عرض كل المشاريع
          </button>
        </div>
      )}
      <p className="source-note">
        العرض لا يشير إلى توافر وحدات أو حالة تنفيذ. تفاصيل المشاريع وصورها
        النهائية تخضع لاعتماد العميل.
      </p>
    </div>
  );
}
