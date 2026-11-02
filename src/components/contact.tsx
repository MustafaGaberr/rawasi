"use client";
import { useState } from "react";
import { ArrowUpLeft, CheckCircle2 } from "lucide-react";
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
          <p className="contact-note">
            معاينة لنموذج التواصل. لا تُرسل البيانات أو تُحفظ في هذه المرحلة.
            قنوات التواصل الرسمية بانتظار الاعتماد.
          </p>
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
              <option>القطاع اللوجستي</option>
              <option>استفسار عام</option>
            </select>
          </label>
          <button className="button light-button" type="submit">
            تجربة تسجيل الاهتمام
            <ArrowUpLeft size={18} aria-hidden="true" />
          </button>
          <div className="form-feedback" role="status">
            {sent && (
              <>
                <CheckCircle2 size={19} aria-hidden="true" />
                اكتملت المعاينة فقط؛ لم تُرسل أو تُحفظ أي بيانات.
              </>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
