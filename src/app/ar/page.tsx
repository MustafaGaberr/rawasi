import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { RtHero } from "@/components/retal/hero";
import { RtCounters } from "@/components/retal/about";
import { RtNewComm, RtProjects } from "@/components/retal/projects";
import { RtWhy } from "@/components/retal/why";
import { RtNews } from "@/components/retal/news";
import { GlobeSection } from "@/components/retal/globe-section";
import { ContactModalButton } from "@/components/retal/contact-modal";
import { getArticles, getCities, getProjects } from "@/lib/data/repository";
import { SERVICES, SITE } from "@/lib/data/rawasi";

export const metadata: Metadata = {
  alternates: { canonical: "/ar" },
  description:
    "رواسي العقارية: مشاريع في جدة والرياض والقصيم، وخدمات التطوير والاستثمار وإدارة الممتلكات منذ 2007.",
};

// Home sequence, top to bottom: the company in numbers, the map, why Rawasi, new communities,
// services, articles, closing contact band.
/** One short line from the service copy: first clause, trimmed, never a broken word. */
function excerpt(text: string) {
  const first = text.split(/[.،]/)[0].trim();
  if (first.length <= 92) return first;
  const cut = first.slice(0, 92);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export default async function Home() {
  const [cities, projects, articles] = await Promise.all([getCities(), getProjects(), getArticles()]);
  return (
    <>
      <RtHero />
      <RtCounters />
      <GlobeSection cities={cities} projects={projects} />
      <RtWhy />
      <RtNewComm>
        <RtProjects projects={projects} cities={cities} />
      </RtNewComm>
      <section className="rt-services">
        <div className="rt-wrap">
          <div className="rt-svc-head">
            <div>
              <p className="rt-eyebrow">خدماتنا</p>
              <h2 className="rt-h2">عشر خدمات تغطي رحلة الأصل العقاري</h2>
            </div>
            <p className="rt-lead">
              من دراسة الفرصة إلى إدارة المرفق، بفريق يعمل وفق معايير واضحة في كل مرحلة.
            </p>
          </div>
          <ul className="rt-svc-grid">
            {SERVICES.slice(0, 6).map((s, i) => (
              <li key={s.slug}>
                <Link href={`/ar/services#${s.slug}`}>
                  <span className="rt-svc-n">{String(i + 1).padStart(2, "0")}</span>
                  <strong className="rt-svc-t">{s.title}</strong>
                  <span className="rt-svc-d">{excerpt(s.body[0])}</span>
                  <span className="rt-svc-a"><ArrowUpLeft size={16} aria-hidden="true" /></span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="rt-cta-btn rt-cta-btn--dark rt-svc-all" href="/ar/services">
            كل الخدمات
          </Link>
        </div>
      </section>
      <RtNews articles={articles.slice(0, 6)} />
      <section className="rt-cta" id="contact">
        <div className="rt-wrap">
          <div className="rt-cta-card">
            <div className="rt-cta-in">
          <div className="rt-cta-main">
            <p className="rt-eyebrow">تواصل معنا</p>
            <h2 className="rt-h2 rt-h2--big">كل وجهة مميزة، تبدأ بحوار.</h2>
            <p className="rt-lead">
              فريق رواسي جاهز للرد على استفساراتك عن المشاريع والوحدات والاستثمار في جدة والرياض والقصيم.
            </p>
          </div>
          <div className="rt-cta-side">
            <span className="rt-cta-k">اتصل بنا مباشرة</span>
            <a className="rt-cta-phone" href={SITE.phoneHref} dir="ltr"><bdi>{SITE.phone}</bdi></a>
            <ContactModalButton className="rt-cta-btn">تواصل معنا</ContactModalButton>
          </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
