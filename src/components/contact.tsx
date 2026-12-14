"use client";
import { useState } from "react";
import { ArrowUpLeft, CheckCircle2, Mail, MessageCircle, Phone } from "lucide-react";
import { SITE } from "@/lib/data/rawasi";

export function Contact() {
  const [sent, setSent] = useState(false);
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
        <form
          className="contact-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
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
          <button className="button light-button" type="submit">
            إرسال الرسالة
            <ArrowUpLeft size={18} aria-hidden="true" />
          </button>
          <div className="form-feedback" role="status">
            {sent && (
              <>
                <CheckCircle2 size={19} aria-hidden="true" />
                النموذج لسه مش مربوط بالباك اند. استخدم الهاتف أو البريد أو
                واتساب فوق لحد ما يتم الربط.
              </>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
