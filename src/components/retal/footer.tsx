import Image from "next/image";
import Link from "next/link";
import { ArrowUp, ArrowUpLeft, Mail, Phone } from "lucide-react";
import { SITE } from "@/lib/data/rawasi";
import { projects } from "@/lib/content";

export function RtFooter() {
  return (
    <footer className="base">
      <div className="frame">
        <div className="base-main">
          <div className="base-about">
            <Link href="/ar" className="base-brand">
              <Image
                src="/images/rawasi-logo-white.png"
                width={110}
                height={85}
                alt="رواسي العقارية"
                unoptimized
              />
            </Link>
            <p>
              شركة سعودية للتطوير والاستثمار العقاري
              <br />
              الرياض، المملكة العربية السعودية
            </p>
          </div>
          <nav aria-label="روابط الشركة">
            <h2>رواسي</h2>
            <Link href="/ar/about">عن الشركة</Link>
            <Link href="/ar/services">خدماتنا</Link>
            <Link href="/ar/partners">شركاؤنا</Link>
            <Link href="/ar/media">المركز الإعلامي</Link>
          </nav>
          <nav aria-label="روابط المشاريع">
            <h2>مشاريعنا</h2>
            {projects.map((p) => (
              <Link href={"/ar/projects/" + p.slug} key={p.slug}>
                {p.title}
              </Link>
            ))}
          </nav>
          <div className="base-contact">
            <h2>تواصل معنا</h2>
            <div className="base-contact-icons" aria-label="قنوات التواصل المباشر">
              <a
                href={SITE.phoneHref}
                className="base-icon-link"
                aria-label="الاتصال عبر الهاتف +966112386090"
                title="+966112386090"
              >
                <Phone size={19} aria-hidden="true" />
              </a>
              <a
                href={SITE.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="base-icon-link"
                aria-label="التواصل عبر واتساب +966112386090"
                title="واتساب"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  <path d="M9.6 9.3c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.1.3 0 .5a7 7 0 0 0 3 2.7c.2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.2.1.3.3.3.5v.5c0 .4-.2.7-.6.9-.6.3-1.4.4-2.1.2a10.4 10.4 0 0 1-5.8-5.1c-.4-.8-.6-1.7-.4-2.6z" />
                </svg>
              </a>
              <a
                href={`mailto:${SITE.email}`}
                className="base-icon-link"
                aria-label={`مراسلتنا عبر البريد الإلكتروني ${SITE.email}`}
                title={SITE.email}
              >
                <Mail size={19} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <div className="socials">
          {SITE.socials.map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noreferrer">
              {s.label}
              <ArrowUpLeft size={16} aria-hidden="true" />
            </a>
          ))}
          <a href="#main" className="base-top-link">
            أعلى الصفحة <ArrowUp size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} رواسي العقارية</span>
          <Link href="/privacy">الخصوصية</Link>
          <Link href="/terms">شروط الاستخدام</Link>
          <Link href="/credits">المصادر</Link>
        </div>
      </div>
    </footer>
  );
}
