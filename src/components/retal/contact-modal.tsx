"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, ArrowUpLeft, CheckCircle2, X } from "lucide-react";
import {
  CONTACT_ERROR_MESSAGE,
  CONTACT_SUCCESS_MESSAGE,
  readContactForm,
  submitContact,
  type ContactStatus,
} from "@/lib/contact";

/** Button that opens the contact form in a modal, with the same fields as /ar/contact. */
export function ContactModalButton({ className = "rt-cta-btn", children = "تواصل معنا" }: { className?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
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
      <button type="button" className={className} onClick={() => { setStatus("idle"); setError(""); setOpen(true); }}>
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
            <form className="rt-modal-form" onSubmit={onSubmit} aria-busy={status === "sending"}>
              <div className="form-honeypot" aria-hidden="true">
                <label>
                  الشركة
                  <input name="company" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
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
              <button type="submit" disabled={status === "sending"}>
                {status === "sending" ? "جاري الإرسال..." : "إرسال الرسالة"} <ArrowUpLeft size={18} aria-hidden="true" />
              </button>
              {status === "success" && (
                <div className="rt-modal-ok" role="status" aria-live="polite">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>{CONTACT_SUCCESS_MESSAGE}</span>
                </div>
              )}
              {status === "error" && (
                <div className="rt-modal-ok is-error" role="alert">
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>{error || CONTACT_ERROR_MESSAGE}</span>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
