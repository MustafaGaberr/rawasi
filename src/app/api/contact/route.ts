import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

// SMTP needs the Node runtime: the edge runtime has no TCP sockets.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  name?: string;
  email?: string;
  interest?: string;
  message?: string;
  company?: string;
};

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, { count: number; reset: number }>();

function tooMany(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

const escape = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, code: "invalid" }, { status: 400 });
  }

  // Honeypot: a person never fills this field, a bot usually does. Answer as if
  // the message went through so the bot learns nothing.
  if (text(body.company, 80)) return NextResponse.json({ ok: true });

  const name = text(body.name, 80);
  const email = text(body.email, 120);
  const interest = text(body.interest, 60);
  const message = text(body.message, 800);

  if (name.length < 2 || !isEmail(email)) {
    return NextResponse.json({ ok: false, code: "invalid" }, { status: 400 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (tooMany(ip)) {
    return NextResponse.json({ ok: false, code: "rate" }, { status: 429 });
  }

  const host = process.env.SMTP_HOST ?? "smtp.hostinger.com";
  const port = Number(process.env.SMTP_PORT ?? 465);
  const secure = (process.env.SMTP_SECURE ?? "true").toLowerCase() !== "false";
  const user = process.env.SMTP_USER ?? "";
  const pass = process.env.SMTP_PASS ?? "";
  const to = process.env.CONTACT_TO ?? "info@rawasi-sa.com";
  const from = process.env.CONTACT_FROM ?? (user || "info@rawasi-sa.com");

  // The form stays up and tells the visitor to use phone or WhatsApp; the reason
  // is only in the server log.
  if (!user || !pass) {
    console.error("[contact] SMTP_USER and SMTP_PASS are not set");
    return NextResponse.json({ ok: false, code: "unavailable" }, { status: 503 });
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const lines = [
    "رسالة جديدة من نموذج التواصل في موقع رواسي",
    "",
    `الاسم: ${name}`,
    `البريد: ${email}`,
    `موضوع الاهتمام: ${interest || "غير محدد"}`,
    "",
    "الرسالة:",
    message || "(بدون نص)",
  ];

  const rows = [
    ["الاسم", name],
    ["البريد", email],
    ["موضوع الاهتمام", interest || "غير محدد"],
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#5b6472">${escape(label)}</td><td style="padding:6px 0;font-weight:600">${escape(value)}</td></tr>`,
    )
    .join("");

  const html = `<div dir="rtl" style="font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:15px;line-height:1.7;color:#0f2c59">
  <p style="margin:0 0 16px">رسالة جديدة من نموذج التواصل في موقع رواسي</p>
  <table style="border-collapse:collapse;margin:0 0 16px">${rows}</table>
  <div style="padding:14px 16px;background:#f9f7f3;border-radius:12px;white-space:pre-wrap">${escape(message || "(بدون نص)")}</div>
  <p style="margin:16px 0 0;color:#5b6472;font-size:13px">للرد على المرسل: ${escape(email)}</p>
</div>`;

  try {
    await transporter.sendMail({
      from: `"موقع رواسي" <${from}>`,
      to,
      replyTo: email,
      subject: `استفسار جديد من الموقع: ${name}${interest ? ` - ${interest}` : ""}`,
      text: lines.join("\n"),
      html,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(
      "[contact] SMTP send failed",
      error instanceof Error ? error.message : String(error),
    );
    return NextResponse.json({ ok: false, code: "send" }, { status: 502 });
  }
}
