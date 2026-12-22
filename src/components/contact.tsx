"use client";

import { useState } from "react";
import { ArrowUpLeft, Mail, MessageCircle, Phone, Copy, MapPin } from "lucide-react";
import { SITE } from "@/lib/data/rawasi";
import { projects } from "@/lib/content";

export function Contact({ subject = "" }: { subject?: string }) {
  const [draft, setDraft] = useState("");
  const [feedback, setFeedback] = useState("");
  const choices = Array.from(
    new Set(
      [
        ...projects.map((p) => p.title),
        "التطوير والاستثمار",
        "الخدمات العقارية",
        "الشراكات",
        "استفسار عام",
        subject,
      ].filter(Boolean),
    ),
  );
  return (
    <section id="contact" className="frame contact-desk">
      <div className="desk-channels">
        <p className="kicker">فريق رواسي</p>
        <h2>تواصل مباشر</h2>
        <a href={SITE.phoneHref}>
          <Phone />
          <bdi>{SITE.phone}</bdi>
        </a>
        <a href={SITE.whatsappHref} target="_blank" rel="noreferrer">
          <MessageCircle />
          واتساب خدمة العملاء
          <ArrowUpLeft />
        </a>
        <a href={"mailto:" + SITE.email}>
          <Mail />
          {SITE.email}
        </a>
        <a href={SITE.offices[0].mapHref} target="_blank" rel="noreferrer">
          <MapPin />
          {SITE.address}
          <ArrowUpLeft />
        </a>
      </div>
      <form
        className="desk-form"
        onChange={() => {
          setDraft("");
          setFeedback("");
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const name = String(data.get("name")).trim(),
            body = String(data.get("message")).trim();
          if (!body || !name) {
            setFeedback("اكتب اسمك ورسالتك أولًا.");
            return;
          }
          setDraft([data.get("interest"), body, name, data.get("email")].join("\n"));
        }}
      >
        <h2>اكتب استفسارك</h2>
        <div>
          <label>
            الاسم
            <input name="name" autoComplete="name" required maxLength={80} dir="auto" />
          </label>
          <label>
            البريد الإلكتروني
            <input name="email" type="email" autoComplete="email" dir="ltr" required maxLength={120} />
          </label>
        </div>
        <label>
          موضوع الاهتمام
          <select name="interest" defaultValue={subject || "استفسار عام"}>
            {choices.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          الرسالة
          <textarea name="message" dir="auto" rows={4} required maxLength={650} placeholder="كيف نساعدك؟" />
        </label>
        <p>راجع رسالتك هنا، ثم اختر البريد أو واتساب لإتمام الإرسال بنفسك.</p>
        {!draft ? (
          <button className="solid" type="submit">
            معاينة الرسالة <ArrowUpLeft size={20} />
          </button>
        ) : (
          <div className="draft-review" role="status">
            <p dir="auto">{draft}</p>
            <a
              href={
                "mailto:" +
                SITE.email +
                "?subject=" +
                encodeURIComponent(draft.split("\n")[0]) +
                "&body=" +
                encodeURIComponent(draft)
              }
            >
              <Mail size={18} />
              فتح البريد
            </a>
            <a
              href={SITE.whatsappHref + "&text=" + encodeURIComponent(draft)}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={18} />
              فتح واتساب
            </a>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(draft);
                  setFeedback("نُسخت الرسالة");
                } catch {
                  setFeedback("يمكنك تحديد النص ونسخه يدويًا.");
                }
              }}
            >
              <Copy size={17} />
              نسخ النص
            </button>
          </div>
        )}
        <span role="status">{feedback}</span>
      </form>
    </section>
  );
}
