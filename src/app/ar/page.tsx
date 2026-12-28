import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { HomePortfolioStage } from "@/components/home-portfolio-stage";
import { HomeServices } from "@/components/home-services";
import { ProjectAtlas } from "@/components/project-atlas";
import { getCities, getProjects } from "@/lib/data/repository";
import { INTRO, SERVICES, SITE } from "@/lib/data/rawasi";
import { media } from "@/lib/content";
import { MediaCard } from "@/components/ui";

export const metadata: Metadata = {
  alternates: { canonical: "/ar" },
  description:
    "رواسي العقارية، تطوير واستثمار وإدارة ممتلكات منذ 2007. استكشف مشاريعنا في جدة والرياض والقصيم.",
};

export default async function Home() {
  const [cities, projects] = await Promise.all([getCities(), getProjects()]);
  return (
    <>
      <HomePortfolioStage projects={projects} cities={cities} />
      <section className="story-slice" aria-labelledby="home-about-title">
        <div className="frame">
          <div className="story-content">
            <p className="kicker">عن رواسي</p>
            <h2 id="home-about-title">بدأنا من الرياض، ونطوّر لمستقبل المملكة</h2>
            <div className="about-founded">
              <span className="about-year" dir="ltr">
                {SITE.founded}
              </span>
              <span className="about-founded-meta">عام التأسيس · الرياض</span>
            </div>
            <p className="about-intro">{INTRO}</p>
            <Link href="/ar/about" className="line-link">
              تعرّف على رواسي <ArrowUpLeft size={19} aria-hidden="true" />
            </Link>
          </div>
          <div className="cut">
            <Image
              src="/images/hero.webp"
              alt="تصوّر معماري لحي سكني"
              fill
              sizes="(max-width:768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>
      <ProjectAtlas cities={cities} projects={projects} />
      <HomeServices services={SERVICES} />
      <section className="frame spread highlights">
        <div className="spread-head">
          <div>
            <p className="kicker">المركز الإعلامي</p>
            <h2>أخبار رواسي</h2>
          </div>
          <Link className="line-link" href="/ar/media">
            كل الأخبار <ArrowUpLeft />
          </Link>
        </div>
        <div className="press-grid">
          {media.slice(0, 3).map((m) => (
            <MediaCard key={m.id} item={m} />
          ))}
        </div>
      </section>
      <section className="outreach frame" id="contact">
        <h2>نتحدّث عن مشروعك؟</h2>
        <a dir="ltr" href={SITE.phoneHref}>
          {SITE.phone}
        </a>
        <Link href="/ar/contact" className="line-link">
          تواصل معنا <ArrowUpLeft />
        </Link>
      </section>
    </>
  );
}
