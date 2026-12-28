"use client";

import { useState } from "react";
import { ArrowUpLeft, Copy, Mail, MapPin, MessageCircle, PencilLine, Phone } from "lucide-react";
import { SITE } from "@/lib/data/rawasi";
import { projects } from "@/lib/content";
import { RawasiSelect } from "./rawasi-select";

export function Contact({ subject = "" }: { subject?: string }) {
  const [interest, setInterest] = useState(subject || "استفسار عام");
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
        <div className="desk-channel-list">
          <a href={SITE.phoneHref} className="desk-channel-card">
            <span className="desk-channel-icon" aria-hidden="true">
              <Phone size={20} />
            </span>
            <span className="desk-channel-copy">
              <small>الهاتف</small>
              <strong>
                <bdi dir="ltr">+966112386090</bdi>
              </strong>
            </span>
            <ArrowUpLeft size={18} aria-hidden="true" className="desk-channel-arrow" />
          </a>
          <a href={SITE.whatsappHref} target="_blank" rel="noreferrer" className="desk-channel-card">
            <span className="desk-channel-icon" aria-hidden="true">
              <MessageCircle size={20} />
            </span>
            <span className="desk-channel-copy">
              <small>واتساب</small>
              <strong>خدمة العملاء المباشرة</strong>
            </span>
            <ArrowUpLeft size={18} aria-hidden="true" className="desk-channel-arrow" />
          </a>
          <a href={"mailto:" + SITE.email} className="desk-channel-card">
            <span className="desk-channel-icon" aria-hidden="true">
              <Mail size={20} />
            </span>
            <span className="desk-channel-copy">
              <small>البريد الإلكتروني</small>
              <strong>
                <bdi dir="ltr">{SITE.email}</bdi>
              </strong>
            </span>
            <ArrowUpLeft size={18} aria-hidden="true" className="desk-channel-arrow" />
          </a>
          <a href={SITE.offices[0].mapHref} target="_blank" rel="noreferrer" className="desk-channel-card">
            <span className="desk-channel-icon" aria-hidden="true">
              <MapPin size={20} />
            </span>
            <span className="desk-channel-copy">
              <small>المقر الرئيسي</small>
              <strong>{SITE.address}</strong>
            </span>
            <ArrowUpLeft size={18} aria-hidden="true" className="desk-channel-arrow" />
          </a>
        </div>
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
          const name = String(data.get("name") ?? "").trim();
          const email = String(data.get("email") ?? "").trim();
          const body = String(data.get("message") ?? "").trim();
          if (!body || !name) {
            setFeedback("اكتب اسمك ورسالتك أولًا.");
            return;
          }
          setDraft([interest, body, name, email].join("\n"));
          setFeedback("");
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
        <RawasiSelect
          name="interest"
          label="موضوع الاهتمام"
          value={interest}
          className="desk-select"
          options={choices.map((x) => ({ value: x, label: x }))}
          onChange={(nextValue) => {
            setInterest(nextValue);
            setDraft("");
            setFeedback("");
          }}
        />
        <label>
          الرسالة
          <textarea name="message" dir="auto" rows={4} required maxLength={650} placeholder="كيف نساعدك؟" />
        </label>
        <p>راجع رسالتك هنا، ثم اختر البريد أو واتساب لإتمام الإرسال بنفسك.</p>
        {!draft ? (
          <button className="solid" type="submit">
            <span>معاينة الرسالة</span>
            <ArrowUpLeft size={19} aria-hidden="true" />
          </button>
        ) : (
          <div className="draft-review" role="status">
            <p dir="auto">{draft}</p>
            <div className="draft-actions">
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
                <Mail size={18} aria-hidden="true" />
                <span>فتح البريد</span>
              </a>
              <a
                href={SITE.whatsappHref + "&text=" + encodeURIComponent(draft)}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} aria-hidden="true" />
                <span>فتح واتساب</span>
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
                <Copy size={17} aria-hidden="true" />
                <span>نسخ النص</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft("");
                  setFeedback("");
                }}
              >
                <PencilLine size={17} aria-hidden="true" />
                <span>تعديل الرسالة</span>
              </button>
            </div>
          </div>
        )}
        <span role="status">{feedback}</span>
      </form>
    </section>
  );
}
