import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { HomeContactCta } from "@/components/home-contact-cta";
import { HomeMediaCarousel } from "@/components/home-media-carousel";
import { HomePortfolioStage } from "@/components/home-portfolio-stage";
import { HomeServices } from "@/components/home-services";
import { ProjectAtlas } from "@/components/project-atlas";
import { getCities, getProjects } from "@/lib/data/repository";
import { INTRO, SERVICES } from "@/lib/data/rawasi";
import { media } from "@/lib/content";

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
            <p className="about-intro">{INTRO}</p>
            <Link href="/ar/about" className="about-cta-btn">
              <span>تعرّف على رواسي</span>
              <ArrowUpLeft size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="cut">
            <Image
              src="/images/rawasi-hq.jpg"
              alt="مبنى شركة رواسي العقارية في الرياض"
              fill
              sizes="(max-width:768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>
      <ProjectAtlas cities={cities} projects={projects} />
      <HomeServices services={SERVICES} />
      <HomeMediaCarousel items={media.slice(0, 5)} />
      <HomeContactCta />
    </>
  );
}
