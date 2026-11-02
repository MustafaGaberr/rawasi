import type { Metadata } from "next";
import {
  PageIntro,
  EditorialImage,
  SectionHeading,
  ActionLink,
} from "@/components/ui";
import { Contact } from "@/components/contact";
export const metadata: Metadata = { title: "عن رواسي" };
export default function About() {
  return (
    <>
      <PageIntro
        title="رؤية راسخة. وأفق يتسع."
        current="عن رواسي"
        description="رواسي العقارية؛ تطوير ينطلق من فهم المكان، ويضع احتياجات الإنسان في صميم الرؤية."
      />
      <div className="container about-cover">
        <EditorialImage
          src="/images/hero.webp"
          alt="مشهد معماري توضيحي للتوجه المؤسسي لرواسي"
          priority
        />
      </div>
      <section className="container about-story section-space">
        <div className="story-title">
          <h2>
            من الأرض،
            {" "}
            <br />
            تبدأ الإمكانات.
          </h2>
        </div>
        <div className="story-body">
          <p className="lead">
            تجمع رواسي العقارية بين التطوير السكني والاستثماري والقطاعين الصناعي
            واللوجستي، ضمن رؤية تلتقي فيها كفاءة التخطيط بجودة الحياة.
          </p>
          <p>
            من خيارات الأراضي السكنية والتجارية في مخطط أجدال، إلى المجتمعات
            السكنية والأصول اللوجستية، تتنوع مجالات الشركة لتخدم احتياجات الأسرة
            والمستثمر وقطاع الأعمال.
          </p>
          <p>
            ترتكز مقاربة التطوير على قراءة الموقع، وفهم استخداماته، والعناية
            بالتفاصيل التي تمنح المكان معناه.
          </p>
          <p className="source-note">
            نبذة مختصرة مستندة إلى المحتوى المقدم، بانتظار الاعتماد التحريري
            النهائي.
          </p>
        </div>
      </section>
      <section className="about-direction">
        <div className="container direction-layout">
          <div>
            <SectionHeading
              title="ما نعمل لأجله."
              description="بيئات عمرانية تستجيب لتطلعات من يعيش فيها ويعمل بها، وتربط بين احتياجات اليوم وإمكانات الغد."
            />
            <div className="mission-item">
              <h3>رؤيتنا للتطوير</h3>
              <p>
                أن تتحول المساحات إلى وجهات ذات معنى، تلتقي فيها جودة التخطيط مع
                تجربة الإنسان.
              </p>
            </div>
            <div className="mission-item">
              <h3>رسالتنا في المكان</h3>
              <p>
                تقديم خيارات سكنية واستثمارية مدروسة، بالاهتمام بالموقع والتصميم
                واحتياجات الاستخدام.
              </p>
            </div>
            <p className="source-note">
              صياغة مقترحة للرؤية والرسالة، وليست نصًا مؤسسيًا معتمدًا.
            </p>
          </div>
          <EditorialImage
            src="/images/residence.jpg"
            alt="عمارة سكنية توضيحية لا تمثل مشاريع الشركة"
          />
        </div>
      </section>
      <section className="container section-space business-activities">
        <SectionHeading
          title="مجالات تكمل بعضها."
          description="تنوع يستجيب لاختلاف احتياجات السكن والاستثمار والأعمال."
        />
        <div className="activity-row">
          <h3>التطوير السكني</h3>
          <p>فلل ومجتمعات سكنية تضع تفاصيل الحياة اليومية في مركز الاهتمام.</p>
        </div>
        <div className="activity-row">
          <h3>تطوير الأراضي والاستثمار</h3>
          <p>خيارات للأراضي السكنية والتجارية ضمن تخطيط عمراني متكامل.</p>
        </div>
        <div className="activity-row">
          <h3>التطوير الصناعي واللوجستي</h3>
          <p>مساحات خدمية وتجارية ومستودعات تدعم احتياجات قطاع الأعمال.</p>
        </div>
        <ActionLink href="/ar/projects">تعرّف على المشاريع</ActionLink>
      </section>
      <Contact />
    </>
  );
}
