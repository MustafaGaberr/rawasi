import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Map } from "lucide-react";
import { RtHero } from "@/components/retal/hero";
import { ProjectAtlas } from "@/components/project-atlas";
import { getCities, getProjects } from "@/lib/data/repository";
import { SERVICES, SITE } from "@/lib/data/rawasi";
import { media } from "@/lib/content";
import { MediaCard } from "@/components/ui";
import { Showcase } from "@/components/showcase";

export const metadata: Metadata = {
  alternates: { canonical: "/ar" },
  description:
    "رواسي العقارية، تطوير واستثمار وإدارة ممتلكات منذ 2007. استكشف مشاريعنا في جدة والرياض والقصيم.",
};

export default async function Home() {
  const [cities, projects] = await Promise.all([getCities(), getProjects()]);
  return (
    <>
      <RtHero />
      <section id="portfolio" className="frame spread">
        <div className="spread-head">
          <div>
            <p className="kicker">جدة، الرياض، القصيم</p>
            <h2>مشاريعنا</h2>
          </div>
          <div className="inline-actions">
            <Link className="line-link" href="#world">
              <Map size={20} />
              على الخريطة
            </Link>
            <Link className="line-link" href="/ar/projects">
              كل المشاريع <ArrowUpLeft size={20} />
            </Link>
          </div>
        </div>
        <Showcase />
      </section>
      <section className="story-slice">
        <div className="frame">
          <div className="story-content">
            <p className="kicker">عن رواسي</p>
            <h2>بدأنا من الرياض</h2>
            <p>
              منذ عام 2007، نطوّر الأراضي والمجمّعات السكنية والمناطق الصناعية في المملكة. نعمل مع شركائنا من
              دراسة الموقع إلى إدارة العقار بعد تسليمه.
            </p>
            <Link href="/ar/about" className="line-link">
              تعرّف على رواسي <ArrowUpLeft />
            </Link>
          </div>
          <div className="cut">
            <Image
              src="/images/hero.webp"
              alt="تصوّر معماري لحي سكني"
              fill
              sizes="(max-width:760px) 100vw, 54vw"
            />
          </div>
        </div>
      </section>
      <ProjectAtlas cities={cities} projects={projects} />
      <section className="frame spread service-preview">
        <div>
          <p className="kicker">خدماتنا</p>
          <h2>
            من دراسة الأرض
            <br />
            إلى إدارة العقار
          </h2>
          <Link href="/ar/services" className="line-link">
            جميع الخدمات <ArrowUpLeft />
          </Link>
        </div>
        <div>
          {SERVICES.slice(0, 5).map((s, i) => (
            <Link key={s.slug} className="row-link" href={"/ar/services#" + s.slug}>
              <small>0{i + 1}</small>
              {s.title}
              <ArrowUpLeft />
            </Link>
          ))}
        </div>
      </section>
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
