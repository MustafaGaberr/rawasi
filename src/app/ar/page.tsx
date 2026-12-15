import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { RtHero } from "@/components/retal/hero";
import { RtCounters } from "@/components/retal/about";
import { RtNewComm, RtProjects } from "@/components/retal/projects";
import { RtWhy } from "@/components/retal/why";
import { RtNews } from "@/components/retal/news";
import { GlobeSection } from "@/components/retal/globe-section";
import { getArticles, getCities, getProjects } from "@/lib/data/repository";
import { SERVICES } from "@/lib/data/rawasi";

// Promotional photography per destination city.
const DEST_IMG: Record<string, string> = {
  jeddah: "/images/hero.webp",
  riyadh: "/images/architecture.jpg",
  "al-qassim": "/images/ph11.jpg",
};

export const metadata: Metadata = {
  alternates: { canonical: "/ar" },
  description:
    "رواسي العقارية: مشاريع في جدة والرياض والقصيم، وخدمات التطوير والاستثمار وإدارة الممتلكات منذ 2007.",
};

// Retal's home sequence with Rawasi's content and the prototype identity:
// hero with counters, new communities, projects rail, why/values, services, destinations on the
// interactive map, media carousel, closing contact band.
export default async function Home() {
  const [cities, projects, articles] = await Promise.all([getCities(), getProjects(), getArticles()]);
  return (
    <>
      <RtHero />
      <RtCounters />
      <RtNewComm />
      <RtProjects projects={projects} cities={cities} />
      <RtWhy />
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
      <GlobeSection cities={cities} projects={projects} />
      <RtNews articles={articles.slice(0, 6)} />
      <section className="rt-dest">
        <div className="rt-wrap">
          <p className="rt-eyebrow">وجهاتنا</p>
          <h2 className="rt-h2">ثلاث مدن، وثلاثة أنواع من التطوير</h2>
          <ul className="rt-dest-list">
            {cities.map((c) => {
              const mine = projects.filter((p) => p.citySlug === c.slug);
              return (
                <li key={c.slug}>
                  <Link href={mine.length === 1 ? `/ar/projects/${mine[0].slug}` : "/ar/projects"}>
                    <span className="rt-dest-img" style={{ backgroundImage: `url(${DEST_IMG[c.slug]})` }} />
                    <span className="rt-dest-body">
                      <strong>{c.name}</strong>
                      <small>{mine.map((p) => p.title).join(" · ")}</small>
                      <em>{mine.length} {mine.length === 1 ? "مشروع" : "مشاريع"}</em>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className="rt-cta" id="contact">
        <div className="rt-wrap">
          <p className="rt-eyebrow">تواصل معنا</p>
          <h2 className="rt-h2 rt-h2--big">كل وجهة مميزة، تبدأ بحوار.</h2>
          <p className="rt-lead">
            فريق رواسي جاهز للرد على استفساراتك عن المشاريع والوحدات والاستثمار في جدة والرياض والقصيم.
          </p>
          <div className="rt-cta-row">
            <a className="rt-cta-btn" href="tel:+966112386090">
              <bdi>00966 11 238 60 90</bdi>
            </a>
            <Link className="rt-cta-btn rt-cta-btn--ghost" href="/ar/contact">
              نموذج التواصل
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
