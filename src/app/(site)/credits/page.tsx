import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = { title: "الاعتمادات" };

const L = (href: string, t: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {t}
  </a>
);

const items: { name: string; body: React.ReactNode }[] = [
  {
    name: "بيانات الخرائط",
    body: (
      <>
        خرائط © {L("https://www.openstreetmap.org/copyright", "مساهمو OpenStreetMap")} (ترخيص ODbL) عبر{" "}
        {L("https://openfreemap.org", "OpenFreeMap")} و{L("https://openmaptiles.org", "OpenMapTiles")}.
      </>
    ),
  },
  {
    name: "صور الأقمار الصناعية",
    body: (
      <>
        {L("https://cloudless.eox.at", "EOxCloudless")} من EOX IT Services GmbH (Contains modified Copernicus
        Sentinel data 2016 &amp; 2017)، ترخيص {L("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")}
        .
      </>
    ),
  },
  {
    name: "حدود المناطق",
    body: <>{L("https://www.geoboundaries.org", "geoBoundaries")}، ترخيص CC BY 4.0.</>,
  },
  {
    name: "خريطة الأرض",
    body: (
      <>
        خامة الأرض من {L("https://www.solarsystemscope.com/textures/", "Solar System Scope")}، ترخيص CC BY
        4.0.
      </>
    ),
  },
  {
    name: "الصور المؤقتة",
    body: <>الصور المؤقتة من {L("https://unsplash.com", "Unsplash")}، وستُستبدل بصور المشاريع المعتمدة.</>,
  },
  {
    name: "الخطوط",
    body: (
      <>
        تستخدم الواجهة خط Kufam المضمّن (ترخيص{" "}
        {L("https://openfontlicense.org", "SIL Open Font License 1.1")}).
      </>
    ),
  },
  {
    name: "مكتبات مفتوحة المصدر",
    body: <>{L("https://maplibre.org", "MapLibre GL JS")} وThree.js وGSAP وFramer Motion وLucide Icons وNext.js.</>,
  },
];

export default function CreditsPage() {
  return (
    <>
      <PageIntro
        title="الاعتمادات"
        current="الاعتمادات"
        description="المصادر والتراخيص التي يعتمد عليها هذا الموقع."
      />
      <section className="frame legal-sheet-wrap">
        <ul className="legal-sheet">
          {items.map((it) => (
            <li key={it.name}>
              <h2>{it.name}</h2>
              <p>{it.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
