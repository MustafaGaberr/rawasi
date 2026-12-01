import { Trophy, MapPin, Wifi, UserRound, Medal, BadgeDollarSign, Headset } from "lucide-react";
import { Reveal } from "./reveal";
const items = [
  [Trophy, "استثمار آمن"], [MapPin, "مواقع استراتيجية"], [Wifi, "نمط حياة معزز"],
  [UserRound, "كوادر شابة وطموحة"], [Medal, "جودة عالية"], [BadgeDollarSign, "أسعار مدروسة"], [Headset, "خدمة ما بعد البيع"],
] as const;
export function RtWhy() {
  return (
    <section className="rt-why">
      <div className="rt-wrap">
        <Reveal><p className="rt-eyebrow">لماذا رواسي</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2 rt-h2--big">نواكب المستقبل، نحو بيئة عمرانية راقية،<br />ومعالم حضارية تتجلى في ضوء <em>رؤية مملكتنا الطموحة</em><br />نحو <em>مستقبل يحقق الاستدامة والابتكار</em> من أجل الأجيال القادمة.</h2></Reveal>
        <ul className="rt-why-list">
          {items.map(([I, t], k) => (
            <li key={t}><Reveal delay={k * 70}><span className="rt-why-ic"><I size={22} strokeWidth={1.3} /></span><p>{t}</p></Reveal></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
