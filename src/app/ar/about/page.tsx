import type { Metadata } from "next";
import { PageIntro, EditorialImage, SectionHeading, ActionLink } from "@/components/ui";

import { GOALS, INTRO, MISSION, SITE, STATS, STORY, VISION } from "@/lib/data/rawasi";

export const metadata: Metadata = {
  alternates: { canonical: "/ar/about" },
  title: "عن رواسي",
  description:
    "رواسي العقارية: شركة سعودية ذات مسؤولية محدودة مقرها الرياض، تأسست عام 2007، تعمل في التطوير والاستثمار والخدمات العقارية.",
};

export default function About() {
  return (
    <>
      <PageIntro
        title="عن رواسي"
        current="عن رواسي"
        description={`منذ عام ${SITE.founded}، نعمل من الرياض في تطوير الأراضي والاستثمار وإدارة الممتلكات.`}
      />
      <div className="container about-cover">
        <EditorialImage src="/images/rawasi-hq.jpg" alt="مبنى شركة رواسي العقارية في الرياض" priority caption={false} />
      </div>
      <section className="container about-story section-space">
        <div className="story-title">
          <h2>
            من الرياض <br />
            بدأت القصة
          </h2>
        </div>
        <div className="story-body">
          <p className="lead">{INTRO}</p>
          {STORY.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>
      <section className="about-direction">
        <div className="container direction-layout">
          <div>
            <SectionHeading
              title="رؤيتنا ومهمتنا"
              description="بوابة عقارية احترافية، وشراكة طويلة الأمد مع المجتمع."
            />
          </div>
          <div className="direction-list">
            <div>
              <h3>رؤيتنا</h3>
              <p>{VISION}</p>
            </div>
            <div>
              <h3>مهمتنا</h3>
              <p>{MISSION}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="container section-space">
        <SectionHeading
          title="أهدافنا الاستراتيجية"
          description="أربعة محاور تقود قرارات التطوير والاستثمار في رواسي."
        />
        <div className="goals-grid">
          {GOALS.map((g) => (
            <div className="goal-card" key={g.title}>
              <h3>{g.title}</h3>
              <p>{g.body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="container section-space">
        <div className="stats-row">
          {STATS.map((s) => (
            <div className="stat" key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="container section-space">
        <div className="inner-cta-band">
          <SectionHeading
            title="تعرّف على أعمالنا"
            description="خمسة مشاريع في جدة والرياض والقصيم والدمام، بين التطوير السكني والصناعي واللوجستي ومتعدد الاستخدامات."
          />
          <ActionLink href="/ar/projects">استكشف المشاريع</ActionLink>
        </div>
      </section>
    </>
  );
}
