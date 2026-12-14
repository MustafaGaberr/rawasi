import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";
import { ProjectBrowser } from "@/components/project-browser";
export const metadata: Metadata = { title: "مشاريعنا", alternates: { canonical: "/ar/projects" }, description: "مشاريع رواسي العقارية في جدة والرياض والقصيم: أجدال جدة، صناعية الشمال، وبالم هيلز." };
export default async function Projects({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const category = ["سكني", "متعدد الاستخدامات", "صناعي"].includes(
    params.category ?? "",
  )
    ? params.category!
    : "";
  return (
    <>
      <PageIntro
        title="لكل طموح، وجهة."
        current="مشاريعنا"
        description="استكشف مجالات رواسي العقارية، من المجتمعات السكنية إلى التطوير الاستثماري والقطاع اللوجستي."
      />
      <ProjectBrowser initialCategory={category} key={category} />
    </>
  );
}
