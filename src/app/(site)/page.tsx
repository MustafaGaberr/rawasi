import { GlobeSection } from "@/components/retal/globe-section";
import { getArticles, getCities, getProjects } from "@/lib/data/repository";
import { RtHero } from "@/components/retal/hero";
import { RtAbout, RtCounters } from "@/components/retal/about";
import { RtNewComm, RtProjects } from "@/components/retal/projects";
import { RtWhy } from "@/components/retal/why";
import { RtNews } from "@/components/retal/news";

// Section order mirrors retal.com.sa: hero, about, counters, interactive world (globe), new communities, projects rail, why, news/blog carousel, footer (in layout).
export default async function Home() {
  const [cities, projects, articles] = await Promise.all([getCities(), getProjects(), getArticles()]);
  return (
    <>
      <RtHero />
      <RtAbout />
      <RtCounters />
      <GlobeSection cities={cities} projects={projects} />
      <RtNewComm>
        <RtProjects projects={projects} cities={cities} />
      </RtNewComm>
      <RtWhy />
      <RtNews articles={articles} />
    </>
  );
}
