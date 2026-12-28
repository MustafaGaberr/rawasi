import Image from "next/image";
import Link from "next/link";
import { ArrowUp, ArrowUpLeft } from "lucide-react";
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
            <a href={SITE.phoneHref}>
              <bdi dir="ltr">{SITE.phone}</bdi>
            </a>
            <a href={"mailto:" + SITE.email}>
              <bdi dir="ltr">{SITE.email}</bdi>
            </a>
            <a href={SITE.whatsappHref} target="_blank" rel="noreferrer">
              واتساب <ArrowUpLeft size={15} aria-hidden="true" />
            </a>
            <Link href="/ar/contact">جميع وسائل التواصل</Link>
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
