"use client";
import { useRef, useState } from "react";
import {
  Search,
  MousePointer2,
  ArrowUpLeft,
  RotateCcw,
  MoveHorizontal,
  Compass,
} from "lucide-react";
import Link from "next/link";
import {
  demoPlots,
  categoryLabels,
  stateLabels,
  type Plot,
} from "@/lib/plan-data";

function PlanGraphic({
  visible = demoPlots,
  selected,
  onSelect,
}: {
  visible?: Plot[];
  selected?: string;
  onSelect?: (id: string) => void;
}) {
  const refs = useRef<Record<string, SVGGElement | null>>({});
  const ids = visible.map((p) => p.id);
  function moveFocus(e: React.KeyboardEvent, id: string) {
    if (!onSelect) return;
    const index = ids.indexOf(id);
    let next = index;
    if (e.key === "ArrowLeft") next = index - 1;
    else if (e.key === "ArrowRight") next = index + 1;
    else if (e.key === "ArrowDown") next = index + 8;
    else if (e.key === "ArrowUp") next = index - 8;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = ids.length - 1;
    else return;
    e.preventDefault();
    refs.current[ids[Math.max(0, Math.min(ids.length - 1, next))]]?.focus();
  }
  return (
    <svg
      className="plan-svg"
      viewBox="0 0 800 430"
      role="group"
      aria-label="مخطط هندسي تصوري من 24 قطعة تجريبية، وليس مخطط أجدال الرسمي"
    >
      <rect
        x="12"
        y="12"
        width="776"
        height="406"
        rx="16"
        fill="#edf2f4"
        stroke="#cbd5e1"
      />
      <rect x="50" y="45" width="690" height="320" rx="8" fill="#fff" />
      <path
        d="M50 166H740M50 274H740M400 45V365"
        stroke="#edf2f4"
        strokeWidth="22"
        fill="none"
      />
      <rect x="59" y="377" width="675" height="25" rx="12" fill="#d7e9e3" />
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i}>
          <circle cx={80 + i * 47} cy="389" r="8" fill="#a5c8b9" />
          <circle cx={78 + i * 47} cy="387" r="4" fill="#bdd7cb" />
        </g>
      ))}
      <text x="400" y="34" textAnchor="middle" fill="#53677c" fontSize="12">
        توزيع هندسي توضيحي
      </text>
      {demoPlots.map((p) => {
        const shown = ids.includes(p.id);
        const active = selected === p.id;
        return (
          <g
            key={p.id}
            ref={(el) => {
              refs.current[p.id] = el;
            }}
            role={onSelect ? "button" : undefined}
            tabIndex={onSelect && shown ? 0 : undefined}
            aria-label={`${p.id}، ${categoryLabels[p.category]}، ${stateLabels[p.state]}`}
            aria-pressed={onSelect ? active : undefined}
            aria-disabled={onSelect && !shown ? true : undefined}
            className={`plot ${active ? "selected" : ""} ${!shown ? "filtered" : ""}`}
            onClick={onSelect && shown ? () => onSelect(p.id) : undefined}
            onKeyDown={(e) => {
              if (onSelect && shown && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onSelect(p.id);
              }
              moveFocus(e, p.id);
            }}
          >
            <rect
              x={p.x}
              y={p.y}
              width={p.width}
              height={p.height}
              rx="3"
              fill={p.category === "residential" ? "#cfdfda" : "#bfdae9"}
              stroke={active ? "#0f2c59" : "#fff"}
              strokeWidth={active ? 4 : 2}
            />
            {p.state === "sample-b" && (
              <path
                d={`M${p.x + 5} ${p.y + 5}h12`}
                stroke="#526878"
                strokeWidth="3"
              />
            )}
            <text
              x={p.x + p.width / 2}
              y={p.y + 45}
              textAnchor="middle"
              fill="#0f2c59"
              fontSize="13"
              fontWeight="600"
              direction="ltr"
            >
              {p.id}
            </text>
          </g>
        );
      })}
      <g transform="translate(765 57)" aria-hidden="true">
        <path d="M0 -20L-7 0H7Z" fill="#0f2c59" />
        <path d="M0 0V15" stroke="#0f2c59" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
export function PlanPreview() {
  return (
    <div className="plan-preview">
      <div className="preview-plan">
        <PlanGraphic selected="D-07" />
        <span className="plan-watermark">مخطط تصوري</span>
      </div>
      <div className="preview-summary">
        <Compass size={30} strokeWidth={1.2} aria-hidden="true" />
        <h3>
          رؤية أشمل.
          {" "}
          <br />
          واختيار أوضح.
        </h3>
        <p>
          استكشف تصورًا لتجربة المخططات المستقبلية. اختر القطعة، واطّلع على
          بياناتها في مكان واحد.
        </p>
        <Link className="text-link" href="/ar/projects/ajdal#masterplan">
          جرّب المخطط التفاعلي
          <ArrowUpLeft size={18} aria-hidden="true" />
        </Link>
        <small>نموذج توضيحي لا يمثل المخطط الرسمي</small>
      </div>
    </div>
  );
}
export function Masterplan() {
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("D-07");
  const visible = demoPlots.filter(
    (p) =>
      (!category || p.category === category) &&
      (!state || p.state === state) &&
      (!search ||
        p.id.toLowerCase().includes(search.trim().toLowerCase()) ||
        p.label.includes(search.trim())),
  );
  const selected = visible.find((p) => p.id === selectedId);
  function reset() {
    setCategory("");
    setState("");
    setSearch("");
    setSelectedId("D-07");
  }
  return (
    <section className="masterplan-section container" id="masterplan">
      <div className="section-heading">
        <h2>المكان، من منظورك.</h2>
        <p>اختر قطعة في المخطط لاستكشاف تجربة عرض البيانات المقترحة.</p>
      </div>
      <p className="demo-notice">
        <span>عرض تصوري تفاعلي</span> هذا الرسم ليس مخطط أجدال المساحي أو
        الرسمي. جميع القطع والحالات بيانات تجريبية، دون أسعار أو توافر تجاري.
      </p>
      <div className="plan-controls">
        <label className="search-field">
          البحث عن قطعة
          <span>
            <Search size={17} aria-hidden="true" />
            <input
              placeholder="مثل D-07"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </span>
        </label>
        <label>
          التصنيف
          <select
            aria-label="التصنيف"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">كل التصنيفات</option>
            {Object.entries(categoryLabels).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          الحالة التجريبية
          <select
            aria-label="الحالة التجريبية"
            value={state}
            onChange={(e) => setState(e.target.value)}
          >
            <option value="">كل النماذج</option>
            {Object.entries(stateLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <button className="reset-button" onClick={reset}>
          <RotateCcw size={17} aria-hidden="true" />
          إعادة الضبط
        </button>
      </div>
      <div className="map-layout">
        <div className="map-workspace">
          <div className="map-topline">
            <span>
              <MousePointer2 size={16} aria-hidden="true" />
              اختر قطعة لاستعراض تفاصيلها
            </span>
            <span role="status">{visible.length} من 24 قطعة تجريبية</span>
          </div>
          <div className="map-scroll">
            <PlanGraphic
              visible={visible}
              selected={selected?.id}
              onSelect={setSelectedId}
            />
          </div>
          <p className="map-mobile-hint">
            <MoveHorizontal size={17} aria-hidden="true" />
            حرّك الرسم أفقيًا أو اختر القطعة من القائمة أدناه
          </p>
          <label className="plot-select">
            اختيار القطعة من القائمة
            <select
              aria-label="اختيار القطعة من القائمة"
              value={selected?.id ?? ""}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              <option value="">اختر قطعة</option>
              {visible.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} — {categoryLabels[p.category]}
                </option>
              ))}
            </select>
          </label>
          <div className="plan-legend">
            <span>
              <i className="residential-dot" />
              سكني تجريبي
            </span>
            <span>
              <i className="commercial-dot" />
              تجاري تجريبي
            </span>
            <span>
              <i className="selected-dot" />
              القطعة المحددة
            </span>
          </div>
          <p className="keyboard-hint">
            لوحة المفاتيح: Tab للتنقل، Enter للاختيار، والأسهم للتحرك بين القطع.
          </p>
          {!visible.length && (
            <div className="map-empty" role="status">
              لا توجد قطع مطابقة.{" "}
              <button onClick={reset}>إعادة عرض النموذج</button>
            </div>
          )}
        </div>
        <aside
          className="plot-details"
          aria-label="تفاصيل القطعة المحددة"
          aria-live="polite"
          aria-atomic="true"
        >
          {selected ? (
            <>
              <span className="detail-tag">قطعة توضيحية</span>
              <h3 dir="ltr">{selected.id}</h3>
              <p>{selected.label}</p>
              <dl>
                <div>
                  <dt>نوع الاستخدام</dt>
                  <dd>{categoryLabels[selected.category]}</dd>
                </div>
                <div>
                  <dt>الحالة في النموذج</dt>
                  <dd>{stateLabels[selected.state]}</dd>
                </div>
                <div>
                  <dt>المساحة والسعر</dt>
                  <dd>غير مدرجين في العرض التجريبي</dd>
                </div>
              </dl>
              <Link className="button light-button" href="#project-contact">
                استفسر عن المشروع
                <ArrowUpLeft size={17} aria-hidden="true" />
              </Link>
              <small>
                هذا الاختيار للتجربة فقط، ولا يُعد حجزًا أو عرض بيع.
              </small>
            </>
          ) : (
            <>
              <MousePointer2 size={28} aria-hidden="true" />
              <h3 className="no-selection">
                {visible.length ? "اختر قطعة" : "لا توجد نتائج"}
              </h3>
              <p>
                {visible.length
                  ? "اختر قطعة من الرسم أو القائمة لعرض بياناتها التجريبية."
                  : "غيّر عوامل التصفية أو أعد ضبط النموذج."}
              </p>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
