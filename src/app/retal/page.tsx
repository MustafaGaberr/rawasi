import { GlobeHero } from "@/components/retal/globe-hero";
import { getCities, getProjects } from "@/lib/data/repository";
import { RtHero } from "@/components/retal/hero";
import { RtAbout } from "@/components/retal/about";
import { RtVerse } from "@/components/retal/verse";
import { RtProjects } from "@/components/retal/projects";
import { RtWhy } from "@/components/retal/why";
import { RtNews } from "@/components/retal/news";

export default async function RetalHome() {
  const [cities, projects] = await Promise.all([getCities(), getProjects()]);
  return (
    <>
      <GlobeHero cities={cities} projects={projects} />
      <RtHero />
      <RtAbout />
      <RtVerse />
      <RtProjects />
      <RtWhy />
      <RtNews />
    </>
  );
}
