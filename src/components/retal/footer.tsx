import Link from "next/link";
import { HomeLink } from "./home-link";
import { Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone, Twitter, Youtube } from "lucide-react";
import { SITE } from "@/lib/data/rawasi";

export function RtFooter() {
  return (
    <footer className="rt-footer">
      <div className="rt-wrap">
        <div className="rt-foot-top">
          <HomeLink className="rt-foot-brand" aria-label="رواسي العقارية - الصفحة الرئيسية">
            <img className="rt-foot-logo" src="/images/rawasi-logo-white.png" alt="رواسي العقارية" width={666} height={516} />
          </HomeLink>
          <p className="rt-foot-about">شركة سعودية للتطوير والاستثمار العقاري، تأسست عام 2007 ومقرها الرياض.</p>
          <div className="rt-social">
            <a href="https://twitter.com/rawasi_ksa" target="_blank" rel="noopener noreferrer" aria-label="إكس" title="إكس"><Twitter size={18} aria-hidden="true" /></a>
            <a href="https://www.linkedin.com/company/%D8%B4%D8%B1%D9%83%D8%A9-%D8%B1%D9%88%D8%A7%D8%B3%D9%8A-%D8%A7%D9%84%D9%85%D8%AA%D9%82%D8%AF%D9%85%D8%A9/" target="_blank" rel="noopener noreferrer" aria-label="لينكد إن" title="لينكد إن"><Linkedin size={18} aria-hidden="true" /></a>
            <a href="https://instagram.com/rawasi_ksa" target="_blank" rel="noopener noreferrer" aria-label="إنستجرام" title="إنستجرام"><Instagram size={18} aria-hidden="true" /></a>
            <a href="https://youtube.com/@Rawasi_ksa" target="_blank" rel="noopener noreferrer" aria-label="يوتيوب" title="يوتيوب"><Youtube size={18} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="rt-foot-cols">
          <div>
            <h4>مجتمعات رواسي</h4>
            <Link href="/ar/projects/ajdal">أجدال جدة</Link>
            <Link href="/ar/projects/north-industrial">صناعية الشمال</Link>
            <Link href="/ar/projects/palm-hills">بالم هيلز</Link>
            <Link href="/ar/projects/abyan-north">أبيان نورث</Link>
          </div>
          <div>
            <h4>عن رواسي</h4>
            <Link href="/ar/about">من نحن</Link>
            <Link href="/ar/services">الخدمات</Link>
            <Link href="/ar/partners">شركاؤنا</Link>
          </div>
          <div>
            <h4>اتصل بنا</h4>
            <Link href="/ar/contact">للاستفسارات والملاحظات</Link>
            <Link href="/ar/media">المركز الإعلامي</Link>
            <div className="rt-foot-ic">
              <a href={SITE.phoneHref}><Phone size={16} /> <bdi>{SITE.phone}</bdi></a>
              <a href={`mailto:${SITE.email}`}><Mail size={16} /> {SITE.email}</a>
              <a href={SITE.whatsappHref} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> واتساب</a>
              {SITE.offices.map((o) => (
                <a key={o.city} href={o.mapHref} target="_blank" rel="noopener noreferrer"><MapPin size={16} /> {o.city}</a>
              ))}
            </div>
          </div>
        </div>
        <div className="rt-legal">
          <span>جميع الحقوق محفوظة © رواسي العقارية 2026</span>
          <span><Link href="/privacy">سياسة الخصوصية</Link> <b>•</b> <Link href="/terms">تعليمات الاستخدام</Link> <b>•</b> <Link href="/credits">التراخيص</Link></span>
        </div>
      </div>
    </footer>
  );
}
