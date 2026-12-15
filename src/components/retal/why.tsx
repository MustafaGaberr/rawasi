import { Trophy, MapPin, Wifi, UserRound, Medal, BadgeDollarSign, Headset } from "lucide-react";
import { Reveal } from "./reveal";
const items = [
  [Trophy, "استثمار آمن"], [MapPin, "مواقع استراتيجية"], [Wifi, "نمط حياة معزز"],
  [UserRound, "كوادر شابة وطموحة"], [Medal, "جودة عالية"], [BadgeDollarSign, "أسعار مدروسة"], [Headset, "خدمة ما بعد البيع"],
] as const;
export function RtWhy() {
  return (
    <section className="rt-why">
      <div className="rt-wrap rt-why-in">
        <Reveal className="rt-why-head">
          <p className="rt-eyebrow">لماذا رواسي</p>
          <h2 className="rt-why-h">
            <span className="rt-why-l1">نواكب المستقبل، نحو بيئة عمرانية راقية، ومعالم حضارية تتجلى في ضوء <em>رؤية مملكتنا الطموحة</em></span>
          </h2>
          <p className="rt-why-lead">نحو مستقبل يحقق الاستدامة والابتكار من أجل الأجيال القادمة.</p>
        </Reveal>
        <ul className="rt-why-list">
          {items.map(([I, t], k) => (
            <li key={t}><Reveal delay={k * 60}><span className="rt-why-ic"><I size={20} strokeWidth={1.25} /></span><p>{t}</p></Reveal></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
