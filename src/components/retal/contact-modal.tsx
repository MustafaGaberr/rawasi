"use client";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpLeft, CheckCircle2, X } from "lucide-react";

/** Button that opens the contact form in a modal, with the same fields as /ar/contact. */
export function ContactModalButton({ className = "rt-cta-btn", children = "تواصل معنا" }: { className?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open]);

  return (
    <>
      <button type="button" className={className} onClick={() => { setSent(false); setOpen(true); }}>
        {children}
      </button>
      {open && (
        <div
          className="rt-modal"
          role="dialog"
          aria-modal="true"
          aria-label="نموذج التواصل"
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <div className="rt-modal-card">
            <button type="button" className="rt-modal-x" onClick={() => setOpen(false)} aria-label="إغلاق"><X size={18} /></button>
            <p className="rt-eyebrow">تواصل معنا</p>
            <h3>أرسل استفسارك</h3>
            <p className="rt-modal-lead">اكتب بياناتك وموضوع اهتمامك، وفريق رواسي يرجع لك في أقرب وقت.</p>
            <form className="rt-modal-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <div className="rt-mrow">
                <label>الاسم<input name="name" autoComplete="name" placeholder="الاسم الكريم" required maxLength={80} /></label>
                <label>البريد الإلكتروني<input name="email" type="email" autoComplete="email" placeholder="name@example.com" dir="ltr" required maxLength={120} /></label>
              </div>
              <label>
                موضوع الاهتمام
                <select name="interest" defaultValue="">
                  <option value="" disabled>اختر مجال اهتمامك</option>
                  <option>المشاريع السكنية</option>
                  <option>التطوير والاستثمار</option>
                  <option>القطاع الصناعي</option>
                  <option>الخدمات العقارية</option>
                  <option>استفسار عام</option>
                </select>
              </label>
              <label>الرسالة<textarea name="message" rows={4} maxLength={800} placeholder="كيف نقدر نساعدك؟" /></label>
              <button type="submit">إرسال الرسالة <ArrowUpLeft size={18} aria-hidden="true" /></button>
              {sent && (
                <div className="rt-modal-ok" role="status">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>النموذج لسه مش مربوط بالباك اند. استخدم الهاتف أو البريد أو واتساب لحد ما يتم الربط.</span>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
