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
          <p className="rt-eyebrow">خدماتنا</p>
          <h2 className="rt-h2">عشر خدمات تغطي رحلة الأصل العقاري</h2>
          <p className="rt-lead">
            من دراسة الفرصة إلى إدارة المرفق، بفريق يعمل وفق معايير واضحة في كل مرحلة.
          </p>
          <ul className="rt-svc-list">
            {SERVICES.slice(0, 6).map((s) => (
              <li key={s.slug}>
                <Link href={`/ar/services#${s.slug}`}>
                  {s.title}
                  <ArrowUpLeft size={18} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <Link className="rt-cta-btn rt-cta-btn--dark" href="/ar/services">
            كل الخدمات
          </Link>
        </div>
      </section>
      <RtNews articles={articles.slice(0, 6)} />
      <section className="rt-cta" id="contact">
        <div className="rt-wrap rt-cta-in">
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
      </section>
    </>
  );
}
