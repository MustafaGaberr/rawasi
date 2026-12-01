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
          <div><h4>مجتمعات رواسي</h4><a href="#">أجدال</a><a href="#">أبيان نورث</a><a href="#">بالم هيلز</a><a href="#">المنطقة الصناعية</a><a href="#">رواسي لوجستيكس</a><a className="rt-btn-line" href="#">عرض الكل</a></div>
          <div><h4>عن رواسي</h4><a href={`${SITE}/about`}>من نحن</a><a href={`${SITE}/services`}>الخدمات</a><a href={`${SITE}/partners`}>شركاؤنا</a></div>
          <div><h4>اتصل بنا</h4><a href={`${SITE}/contact`}>للاستفسارات والملاحظات</a><a href={`${SITE}/articles`}>المركز الإعلامي</a>
            <div className="rt-foot-ic"><a href="tel:+966112386090"><Phone size={16} /> <bdi>00966 11 238 60 90</bdi></a><a href="mailto:info@rawasi-sa.com"><Mail size={16} /> info@rawasi-sa.com</a><a href="https://api.whatsapp.com/send?phone=966112386090" target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> واتساب</a></div></div>
          <div><h4>تابعنا</h4><div className="rt-social">
            <a href="https://twitter.com/rawasi_ksa" target="_blank" rel="noopener noreferrer"><Twitter size={18} /> إكس</a>
            <a href="https://www.linkedin.com/company/%D8%B4%D8%B1%D9%83%D8%A9-%D8%B1%D9%88%D8%A7%D8%B3%D9%8A-%D8%A7%D9%84%D9%85%D8%AA%D9%82%D8%AF%D9%85%D8%A9/" target="_blank" rel="noopener noreferrer"><Linkedin size={18} /> لينكد إن</a>
            <a href="https://instagram.com/rawasi_ksa" target="_blank" rel="noopener noreferrer"><Instagram size={18} /> إنستجرام</a>
            <a href="https://youtube.com/@Rawasi_ksa" target="_blank" rel="noopener noreferrer"><Youtube size={18} /> يوتيوب</a>
          </div></div>
        </div>
        <div className="rt-offices">
          <div><h4>المقر الرئيسي، الرياض</h4><p>الرياض، المملكة العربية السعودية</p><a className="rt-btn-line rt-dir" href="https://www.google.com/maps?q=24.804868,46.624611" target="_blank" rel="noopener noreferrer"><MapPin size={15} /> احصل على الاتجاهات</a></div>
        </div>
        <div className="rt-legal">
          <HomeLink className="rt-foot-logo-link" aria-label="رواسي العقارية - الصفحة الرئيسية"><img className="rt-foot-logo" src="/images/rawasi-logo-white.png" alt="رواسي العقارية" width={666} height={516} /></HomeLink>
          <span>جميع الحقوق محفوظة © رواسي العقارية 2026</span>
          <span><a href="#">سياسة الخصوصية</a> <b>•</b> <a href="#">تعليمات الاستخدام</a> <b>•</b> <Link href="/credits">التراخيص</Link></span>
        </div>
      </div>
    </footer>
  );
}
