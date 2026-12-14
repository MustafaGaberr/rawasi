import Link from "next/link";
import Image from "next/image";
import { navigation } from "@/lib/content";
import { SITE } from "@/lib/data/rawasi";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link href="/ar">
            <Image
              src="/images/rawasi-logo.jpeg"
              alt="رواسي العقارية"
              width={114}
              height={92}
            />
          </Link>
          <p>
            ثبات الجذور.
            <br />
            واتساع الرؤية.
          </p>
        </div>
        <div>
          <h2>اكتشف رواسي</h2>
          <nav aria-label="روابط التذييل">
            {navigation.slice(1).map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div>
          <h2>تواصل معنا</h2>
          <nav aria-label="قنوات التواصل">
            <a href={SITE.phoneHref} dir="ltr">
              {SITE.phone}
            </a>
            <a href={`mailto:${SITE.email}`} dir="ltr">
              {SITE.email}
            </a>
            <a href={SITE.whatsappHref} target="_blank" rel="noreferrer">
              واتساب خدمة العملاء
            </a>
            <span>{SITE.address}</span>
          </nav>
        </div>
        <div className="footer-note">
          <h2>تابع رواسي</h2>
          <nav aria-label="حسابات التواصل الاجتماعي">
            {SITE.socials.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            ))}
          </nav>
          <span>
            <Link href="/credits">التراخيص</Link>
          </span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>رواسي العقارية © {new Date().getFullYear()}</span>
        <span>
          <Link href="/privacy">سياسة الخصوصية</Link> ·{" "}
          <Link href="/terms">الشروط والأحكام</Link>
        </span>
      </div>
    </footer>
  );
}
