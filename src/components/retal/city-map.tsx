"use client";
import { useMemo, useState } from "react";
import { GraduationCap, Hospital, Landmark, Plane, ShoppingBag, Trees } from "lucide-react";
import { projectHref, type City, type Project } from "@/lib/projects";

// Procedural, original city map (own code, no third-party map data). Mock layout seeded per city.
const W = 1200, H = 700;
function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const POI = [
  { k: "edu", n: "جامعة", I: GraduationCap }, { k: "med", n: "مستشفى", I: Hospital }, { k: "mall", n: "مركز تسوق", I: ShoppingBag },
  { k: "air", n: "المطار", I: Plane }, { k: "park", n: "حديقة", I: Trees }, { k: "mos", n: "مسجد", I: Landmark },
];

export function CityMap({ city, projects }: { city: City; projects: Project[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const g = useMemo(() => {
    const r = rng(city.slug);
    const roads = Array.from({ length: 7 }, () => {
      const y1 = 60 + r() * 580, y2 = 60 + r() * 580, c = 150 + r() * 400;
      return r() > 0.5 ? `M-20 ${y1} Q${W / 2} ${c} ${W + 20} ${y2}` : `M${y1 * 1.6} -20 Q${c * 2} ${H / 2} ${y2 * 1.6} ${H + 20}`;
    });
    const blocks = Array.from({ length: 150 }, () => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()), x = W / 2 + Math.cos(a) * d * 430, y = H / 2 + Math.sin(a) * d * 260;
      return { x, y, w: 14 + r() * 34, h: 10 + r() * 24, o: 0.35 + r() * 0.4 };
    });
    const greens = Array.from({ length: 9 }, () => ({ x: 80 + r() * 1040, y: 60 + r() * 580, rx: 24 + r() * 60, ry: 14 + r() * 38 }));
    const wadi = `M${r() * 300} -10 C ${300 + r() * 200} 200, ${500 + r() * 300} 450, ${700 + r() * 400} ${H + 10}`;
    const pois = Array.from({ length: 9 }, (_, i) => {
      const p = POI[i % POI.length]; const a = r() * Math.PI * 2, d = 0.35 + r() * 0.65;
      return { ...p, id: i, name: `${p.n} ${["الأمل", "الواحة", "النخبة", "الشرق", "الندى"][Math.floor(r() * 5)]}`, x: W / 2 + Math.cos(a) * d * 470, y: H / 2 + Math.sin(a) * d * 270 };
    });
    const pins = projects.map((p, i) => {
      const a = (i / Math.max(1, projects.length)) * Math.PI * 2 + r() * 0.8, d = 0.25 + r() * 0.5;
      return { p, x: W / 2 + Math.cos(a) * d * 380, y: H / 2 + Math.sin(a) * d * 220 };
    });
    return { roads, blocks, greens, wadi, pois, pins };
  }, [city.slug, projects]);
  const sel = g.pins.find((q) => q.p.slug === open);

  return (
    <div className="cm" key={city.slug}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`خريطة ${city.name}`} onClick={() => setOpen(null)}>
        <rect width={W} height={H} fill="#e8dcc3" />
        <g className="cm-art">
          <path d={g.wadi} fill="none" stroke="#c9d8b0" strokeWidth="26" strokeLinecap="round" opacity=".55" />
          {g.greens.map((e, i) => <ellipse key={i} cx={e.x} cy={e.y} rx={e.rx} ry={e.ry} fill="#b9cf98" opacity=".75" />)}
          {g.blocks.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="2" fill="#cdbb98" opacity={b.o} />)}
          {g.roads.map((d, i) => <g key={i}><path d={d} fill="none" stroke="#cdbb98" strokeWidth="11" /><path d={d} fill="none" stroke="#fbf6ea" strokeWidth="7" /></g>)}
        </g>
        {g.pois.map((q) => (
          <g key={q.id} transform={`translate(${q.x},${q.y})`}><g className="cm-poi" style={{ animationDelay: `${300 + q.id * 60}ms` }}>
            <circle r="15" className="cm-poi-c" />
            <q.I x={-9} y={-9} width={18} height={18} color="#8a6a3d" strokeWidth={2} />
            <text y="30" textAnchor="middle">{q.name}</text>
          </g></g>
        ))}
        {g.pins.map(({ p, x, y }, i) => (
          <g key={p.slug} transform={`translate(${x},${y})`}><g className={`cm-pin ${open === p.slug ? "is-sel" : ""}`} style={{ animationDelay: `${500 + i * 120}ms` }}
            tabIndex={0} role="button" aria-label={p.title} onClick={(e) => { e.stopPropagation(); setOpen(p.slug); }} onKeyDown={(e) => { if (e.key === "Enter") setOpen(p.slug); }}>
            <g className="cm-pin-in">
              <path d="M-7 22 L0 32 L7 22Z" fill="#fff" />
              <rect x={-52} y={-24} width={104} height={48} rx={7} fill="#fff" className="cm-pin-box" />
              <text textAnchor="middle" y={1} dominantBaseline="middle" className="cm-pin-t">{p.title.length > 13 ? p.title.slice(0, 12) + "…" : p.title}</text>
              <circle cy={34} r={3.5} fill="#0f2c59" />
            </g>
          </g></g>
        ))}
        {sel && (
          <g transform={`translate(${sel.x},${sel.y - 70})`}><g className="cm-pop">
            <rect x={-118} y={-30} width={236} height={60} rx={10} fill="#fff" />
            <path d="M-8 30 L0 40 L8 30Z" fill="#fff" />
            <text x={-104} y={-4} className="cm-pop-t">{sel.p.title}</text>
            <text x={-104} y={16} className="cm-pop-s">{sel.p.category}</text>
            <a href={projectHref(sel.p)}><circle cx={92} cy={0} r={17} fill="#0f2c59" /><path d="M96 -7 L88 0 L96 7" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></a>
          </g></g>
        )}
      </svg>
      <p className="cm-title"><span>{city.name}</span></p>
    </div>
  );
}
