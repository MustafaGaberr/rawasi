import Link from "next/link";
import { HomeLink } from "./home-link";
import { Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone, Twitter, Youtube } from "lucide-react";

// Real contact data from https://rawasi-sa.com/ar (contact page and footer).
const SITE = "https://rawasi-sa.com/ar";
export function RtFooter() {
  return (
    <footer className="rt-footer">
      <div className="rt-wrap">
        <div className="rt-foot-cols">
          <div><h4>مجتمعات رواسي</h4><Link href="/ar/projects/ajdal">أجدال جدة</Link><Link href="/ar/projects/north-industrial">صناعية الشمال</Link><Link href="/ar/projects/palm-hills">بالم هيلز</Link><Link className="rt-btn-line" href="/ar/projects">عرض الكل</Link></div>
          <div><h4>عن رواسي</h4><Link href="/ar/about">من نحن</Link><Link href="/ar/services">الخدمات</Link><Link href="/ar/partners">شركاؤنا</Link></div>
          <div><h4>اتصل بنا</h4><Link href="/ar/contact">للاستفسارات والملاحظات</Link><Link href="/ar/media">المركز الإعلامي</Link>
            <div className="rt-foot-ic"><a href="tel:+966112386090"><Phone size={16} /> <bdi>00966 11 238 60 90</bdi></a><a href="mailto:info@rawasi-sa.com"><Mail size={16} /> info@rawasi-sa.com</a><a href="https://api.whatsapp.com/send?phone=966112386090" target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> واتساب</a><a href="https://www.google.com/maps?q=24.804868,46.624611" target="_blank" rel="noopener noreferrer"><MapPin size={16} /> الرياض، المملكة العربية السعودية</a></div></div>
          <div><h4>تابعنا</h4><div className="rt-social">
            <a href="https://twitter.com/rawasi_ksa" target="_blank" rel="noopener noreferrer"><Twitter size={18} /> إكس</a>
            <a href="https://www.linkedin.com/company/%D8%B4%D8%B1%D9%83%D8%A9-%D8%B1%D9%88%D8%A7%D8%B3%D9%8A-%D8%A7%D9%84%D9%85%D8%AA%D9%82%D8%AF%D9%85%D8%A9/" target="_blank" rel="noopener noreferrer"><Linkedin size={18} /> لينكد إن</a>
            <a href="https://instagram.com/rawasi_ksa" target="_blank" rel="noopener noreferrer"><Instagram size={18} /> إنستجرام</a>
            <a href="https://youtube.com/@Rawasi_ksa" target="_blank" rel="noopener noreferrer"><Youtube size={18} /> يوتيوب</a>
          </div></div>
        </div>
        <div className="rt-legal">
          <HomeLink className="rt-foot-logo-link" aria-label="رواسي العقارية - الصفحة الرئيسية"><img className="rt-foot-logo" src="/images/rawasi-logo-white.png" alt="رواسي العقارية" width={666} height={516} /></HomeLink>
          <span>جميع الحقوق محفوظة © رواسي العقارية 2026</span>
          <span><Link href="/privacy">سياسة الخصوصية</Link> <b>•</b> <Link href="/terms">تعليمات الاستخدام</Link> <b>•</b> <Link href="/credits">التراخيص</Link></span>
        </div>
      </div>
    </footer>
  );
}
