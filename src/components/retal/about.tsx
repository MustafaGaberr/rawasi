"use client";
import { Reveal } from "./reveal";

export function RtAbout() {
  return (
      <section id="story" className="rt-about rt-wrap">
        <Reveal><p className="rt-eyebrow">قصتنا</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2">رواسي <em>العقارية</em><br />تأسست في عام 2007</h2></Reveal>
        <Reveal delay={160}><p className="rt-lead">على مدى السنوات العشر الماضية، بدأنا مثل جميع الشركات في هذا الزراعة المباركة وهي رواسي العقارية، التي تجلب الآن ثمارها من خلال العديد من المشاريع التطويرية والتسويقية والاستثمارية والسكنية والتجارية والصناعية. تمكنت الشركة من تنويع المنتجات مع تنفيذ خطط متوازنة لتطوير الهيكل التنظيمي والإداري لضمان فعالية الخدمات المقدمة وتأهيل واستيعاب عدد من الشباب الطموحين السعوديين الذين أصبحوا جزءًا من العاملين في الشركة وأثبتوا مهاراتهم العالية في العمل. ونحن نسعى لتقديم مستوى عالٍ في المنتجات والخدمات الممتازة التي تتوافق مع رؤية المملكة 2030.</p></Reveal>
        <Reveal delay={240}><a className="rt-btn" href="https://rawasi-sa.com/ar/about" target="_blank" rel="noopener noreferrer">من نحن</a></Reveal>
      </section>
  );
}

export function RtCounters() {
  return (
    <section id="about" className="rt-abt rt-wrap">
      <Reveal><p className="rt-eyebrow">من نحن</p></Reveal>
      <Reveal delay={60}><h2 className="rt-abt-title">عن <em>رواسي</em></h2></Reveal>
      <div className="rt-abt-grid">
        <Reveal delay={120} className="rt-abt-info">
          <p className="rt-abt-lead">شركة سعودية في التطوير والاستثمار العقاري، من الرياض ومنذ 2007، نعمل على تطوير وتسويق وإدارة الأصول العقارية، بمشاريع سكنية وصناعية ومتعددة الاستخدامات في جدة والرياض والقصيم.</p>
          <dl className="rt-abt-meta">
            <div><dt>الكيان</dt><dd>شركة سعودية ذات مسؤولية محدودة</dd></div>
            <div><dt>المقر</dt><dd>الرياض</dd></div>
            <div><dt>القطاعات</dt><dd>سكني · تجاري · صناعي</dd></div>
          </dl>
          <div className="rt-abt-stats">
            <div><span className="rt-count"><bdi>2007</bdi></span><p>سنة التأسيس</p></div>
            <div><span className="rt-count"><bdi>4</bdi></span><p>أهداف استراتيجية معلنة</p></div>
            <div><span className="rt-count"><bdi>3</bdi></span><p>مجتمعات معروضة على الموقع</p></div>
            <div><span className="rt-count"><bdi>10</bdi></span><p>خدمات معروضة على الموقع</p></div>
          </div>
          <a className="rt-btn rt-abt-btn" href="https://rawasi-sa.com/ar/about" target="_blank" rel="noopener noreferrer">من نحن</a>
        </Reveal>
        <Reveal delay={180} className="rt-abt-fig">
          <figure>
            <div className="rt-abt-shot">
              <img src="/images/rawasi-hq.svg" alt="رسم توضيحي لواجهة مبنى إداري بألوان هوية رواسي" loading="lazy" />
              <div className="rt-abt-sign"><img src="/images/rawasi-logo-white.png" alt="" /></div>
            </div>
            <figcaption>رسم توضيحي لواجهة إدارية بألوان الهوية، وليس صورة المقر الفعلي.</figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
