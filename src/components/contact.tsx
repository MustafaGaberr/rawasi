"use client";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowUpLeft, CheckCircle2, Mail, MessageCircle, Phone } from "lucide-react";
import { SITE } from "@/lib/data/rawasi";
import {
  CONTACT_ERROR_MESSAGE,
  CONTACT_SUCCESS_MESSAGE,
  readContactForm,
  submitContact,
  type ContactStatus,
} from "@/lib/contact";

export function Contact() {
  const [status, setStatus] = useState<ContactStatus>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const parsed = readContactForm(form);
    if (!parsed.ok) {
      setStatus("error");
      setError(parsed.error);
      return;
    }
    setStatus("sending");
    setError("");
    const result = await submitContact(parsed.payload);
    if (result.ok) {
      setStatus("success");
      form.reset();
    } else {
      setStatus("error");
      setError(result.error ?? CONTACT_ERROR_MESSAGE);
    }
  }

  return (
    <section id="contact" className="contact-section">
      <div className="container contact-layout">
        <div>
          <h2>
            كل وجهة مميزة،
            <br />
            تبدأ بحوار.
          </h2>
          <p>تعرف على مشاريع رواسي، وشاركنا تطلعاتك للسكن أو الاستثمار.</p>
          <ul className="contact-channels">
            <li>
              <a href={SITE.phoneHref}>
                <Phone size={17} aria-hidden="true" />
                <span dir="ltr">{SITE.phone}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`}>
                <Mail size={17} aria-hidden="true" />
                <span dir="ltr">{SITE.email}</span>
              </a>
            </li>
            <li>
              <a href={SITE.whatsappHref} target="_blank" rel="noreferrer">
                <MessageCircle size={17} aria-hidden="true" />
                واتساب خدمة العملاء
              </a>
            </li>
          </ul>
          <p className="contact-note">{SITE.address}</p>
        </div>
        <form className="contact-form" onSubmit={onSubmit} aria-busy={status === "sending"}>
          <div className="form-honeypot" aria-hidden="true">
            <label>
              الشركة
              <input name="company" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="form-pair">
            <label>
              الاسم
              <input
                name="name"
                autoComplete="name"
                placeholder="الاسم الكريم"
                required
                maxLength={80}
              />
            </label>
            <label>
              البريد الإلكتروني
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                dir="ltr"
                required
                maxLength={120}
              />
            </label>
          </div>
          <label>
            موضوع الاهتمام
            <select name="interest" defaultValue="">
              <option value="" disabled>
                اختر مجال اهتمامك
              </option>
              <option>المشاريع السكنية</option>
              <option>التطوير والاستثمار</option>
              <option>القطاع الصناعي</option>
              <option>الخدمات العقارية</option>
              <option>استفسار عام</option>
            </select>
          </label>
          <label>
            الرسالة
            <textarea name="message" rows={3} maxLength={800} placeholder="كيف نقدر نساعدك؟" />
          </label>
          <button className="button light-button" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "جاري الإرسال..." : "إرسال الرسالة"}
            <ArrowUpLeft size={18} aria-hidden="true" />
          </button>
          <div
            className={`form-feedback${status === "error" ? " is-error" : ""}${status === "success" ? " is-success" : ""}`}
            role={status === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            {status === "success" && (
              <>
                <CheckCircle2 size={19} aria-hidden="true" />
                {CONTACT_SUCCESS_MESSAGE}
              </>
            )}
            {status === "error" && (
              <>
                <AlertCircle size={19} aria-hidden="true" />
                {error || CONTACT_ERROR_MESSAGE}
              </>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
