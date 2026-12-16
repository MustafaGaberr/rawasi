// Client side of the contact form. The form posts to /api/contact, which sends the
// message over SMTP (Hostinger). Credentials live only in Vercel environment
// variables, never in the repo, and the server never passes technical detail back
// to the visitor.

export type ContactPayload = {
  name: string;
  email: string;
  interest?: string;
  message?: string;
  /** Honeypot: hidden field a real visitor leaves empty. */
  company?: string;
};

export type ContactStatus = "idle" | "sending" | "success" | "error";

export type ContactResult = { ok: boolean; error?: string };

/** One message for every failure, so nothing technical reaches the visitor. */
export const CONTACT_ERROR_MESSAGE =
  "تعذّر إرسال رسالتك الآن. حاول مرة أخرى بعد قليل، أو تواصل معنا على الهاتف أو واتساب.";

export const CONTACT_SUCCESS_MESSAGE =
  "وصلتنا رسالتك، وسيتواصل معك فريق رواسي في أقرب وقت.";

export async function submitContact(payload: ContactPayload): Promise<ContactResult> {
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      if (data && data.ok === false) return { ok: false, error: CONTACT_ERROR_MESSAGE };
      return { ok: true };
    }

    return { ok: false, error: CONTACT_ERROR_MESSAGE };
  } catch {
    return { ok: false, error: CONTACT_ERROR_MESSAGE };
  }
}

/** Reads the form, trims it, and validates the two required fields. */
export function readContactForm(form: HTMLFormElement):
  | { ok: true; payload: ContactPayload }
  | { ok: false; error: string } {
  const data = new FormData(form);
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  const interest = String(data.get("interest") ?? "").trim();
  const message = String(data.get("message") ?? "").trim();
  const company = String(data.get("company") ?? "").trim();

  if (name.length < 2) return { ok: false, error: "اكتب اسمك من فضلك." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: "اكتب بريد إلكتروني صحيح." };

  return { ok: true, payload: { name, email, interest, message, company } };
}
