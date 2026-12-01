import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from "lucide-react";
export function RtFooter() {
  return (
    <footer className="rt-footer">
      <div className="rt-wrap">
        <div className="rt-foot-cols">
          <div><h4>مجتمعات رواسي</h4><a href="#">أجدال</a><a href="#">أبيان نورث</a><a href="#">بالم هيلز</a><a href="#">المنطقة الصناعية</a><a href="#">رواسي لوجستيكس</a><a className="rt-btn-line" href="#">عرض الكل</a></div>
          <div><h4>عن رواسي</h4><a href="#">كلمة رئيس مجلس الإدارة</a><a href="#">رحلتنا</a><a href="#">بوابة الموردين</a></div>
          <div><h4>اتصل بنا</h4><a href="#">للاستفسارات والملاحظات</a><a href="#">المركز الإعلامي</a><a href="#">الشركاء</a><a href="#">الأسئلة الشائعة</a>
            <div className="rt-foot-ic"><a href="tel:+966000000000"><Phone size={16} /> 920 000 000</a><a href="mailto:info@example.com"><Mail size={16} /> info@example.com</a></div></div>
          <div><h4>تابعنا</h4><div className="rt-social">
            <a href="#" aria-label="إكس"><Twitter /></a><a href="#" aria-label="لينكد إن"><Linkedin /></a><a href="#" aria-label="إنستجرام"><Instagram /></a><a href="#" aria-label="يوتيوب"><Youtube /></a><a href="#" aria-label="فيسبوك"><Facebook /></a>
          </div></div>
        </div>
        <div className="rt-offices">
          <div><h4>جدة</h4><p>المقر الرئيسي، عنوان مؤقت، حي مؤقت</p><a className="rt-btn-line rt-dir" href="#"><MapPin size={15} /> احصل على الاتجاهات</a></div>
          <div><h4>الرياض</h4><p>المكتب الإقليمي ومركز المبيعات، عنوان مؤقت</p><a className="rt-btn-line rt-dir" href="#"><MapPin size={15} /> احصل على الاتجاهات</a></div>
          <div><h4>الخبر</h4><p>المكتب الإقليمي ومركز المبيعات، عنوان مؤقت</p><a className="rt-btn-line rt-dir" href="#"><MapPin size={15} /> احصل على الاتجاهات</a></div>
        </div>
        <p className="rt-credits">
          مصادر البيانات والصور: خرائط © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">مساهمو OpenStreetMap</a> عبر <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> و<a href="https://openmaptiles.org" target="_blank" rel="noopener noreferrer">OpenMapTiles</a>
          {" · "}صور الأقمار الصناعية: <a href="https://cloudless.eox.at" target="_blank" rel="noopener noreferrer">EOxCloudless</a> (Contains modified Copernicus Sentinel data 2016 &amp; 2017) CC BY 4.0
          {" · "}حدود المناطق: <a href="https://www.geoboundaries.org" target="_blank" rel="noopener noreferrer">geoBoundaries</a> CC BY 4.0
          {" · "}خريطة الأرض: <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer">Solar System Scope</a> CC BY 4.0
          {" · "}صور مؤقتة من <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer">Unsplash</a>
        </p>
        <div className="rt-legal">
          <img className="rt-foot-logo" src="/images/rawasi-logo-white.png" alt="رواسي العقارية" width={666} height={516} />
          <span>جميع الحقوق محفوظة © رواسي العقارية 2026</span>
          <span><a href="#">سياسة الخصوصية</a> <b>•</b> <a href="#">تعليمات الاستخدام</a></span>
        </div>
      </div>
    </footer>
  );
}
