import Link from "next/link";
import Image from "next/image";
import { navigation } from "@/lib/content";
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
          <h2>نحو وجهتك القادمة</h2>
          <nav aria-label="روابط المشاريع">
            <Link href="/ar/projects/ajdal">مخطط أجدال</Link>
            <Link href="/ar/projects?category=سكني">المشاريع السكنية</Link>
            <Link href="/ar#contact">تواصل معنا</Link>
          </nav>
        </div>
        <div className="footer-note">
          <h2>رواسي الرقمية</h2>
          <p>
            تصور بصري أولي للمنصة.
            <br />
            العربية أولًا، وبنية مهيأة للتوسع اللغوي.
          </p>
          <span>المرحلة الأولى · معاينة محلية</span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>رواسي العقارية © {new Date().getFullYear()}</span>
        <span>الصور والمخططات التوضيحية لا تمثل معلومات بيع معتمدة.</span>
      </div>
    </footer>
  );
}
