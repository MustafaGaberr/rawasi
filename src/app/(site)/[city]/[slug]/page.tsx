import { notFound, permanentRedirect } from "next/navigation";
import { getProject, getProjects } from "@/lib/data/repository";
import { projectHref } from "@/lib/projects";

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ city: p.citySlug, slug: p.slug }));
}
export default async function LegacyProject({ params }: { params: Promise<{ city: string; slug: string }> }) {
  const { city, slug } = await params;
  const project = await getProject(city, slug);
  if (!project) notFound();
  permanentRedirect(projectHref(project));
}
