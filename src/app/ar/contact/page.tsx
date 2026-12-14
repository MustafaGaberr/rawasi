import type { Metadata } from "next";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { PageIntro } from "@/components/ui";
import { Contact } from "@/components/contact";
import { SITE } from "@/lib/data/rawasi";

export const metadata: Metadata = {
  alternates: { canonical: "/ar/contact" },
  title: "اتصل بنا",
  description:
    "تواصل مع رواسي العقارية: هاتف 00966 11 238 60 90، البريد info@rawasi-sa.com، وواتساب خدمة العملاء. المقر الرئيسي في الرياض، المملكة العربية السعودية.",
};

const items = [
  { icon: Phone, label: "الهاتف", value: SITE.phone, href: SITE.phoneHref, ltr: true },
  { icon: MessageCircle, label: "واتساب", value: SITE.whatsapp, href: SITE.whatsappHref, ltr: true },
  { icon: Mail, label: "البريد الإلكتروني", value: SITE.email, href: `mailto:${SITE.email}`, ltr: true },
  { icon: MapPin, label: "العنوان", value: SITE.address, href: undefined, ltr: false },
];

export default function ContactPage() {
  return (
    <>
      <PageIntro
        title="اتصل بنا"
        current="اتصل بنا"
        description="فريق رواسي جاهز للرد على استفساراتك حول المشاريع والخدمات، ومناقشة فرص الاستثمار والتطوير."
      />
      <section className="container section-space">
        <div className="contact-cards">
          {items.map((it) => {
            const Icon = it.icon;
            const inner = (
              <>
                <Icon size={22} strokeWidth={1.4} aria-hidden="true" />
                <span className="contact-card-label">{it.label}</span>
                <span className="contact-card-value" dir={it.ltr ? "ltr" : undefined}>
                  {it.value}
                </span>
              </>
            );
            return it.href ? (
              <a className="contact-card" href={it.href} key={it.label}>
                {inner}
              </a>
            ) : (
              <div className="contact-card" key={it.label}>
                {inner}
              </div>
            );
          })}
        </div>
        <div className="contact-socials">
          {SITE.socials.map((s) => (
            <a href={s.href} key={s.href} target="_blank" rel="noreferrer">
              {s.label}
            </a>
          ))}
        </div>
      </section>
      <Contact />
    </>
  );
}
