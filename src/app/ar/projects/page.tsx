import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";
import { ProjectBrowser } from "@/components/project-browser";
export const metadata: Metadata = { title: "مشاريعنا" };
export default async function Projects({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const category = ["سكني", "متعدد الاستخدامات", "صناعي", "لوجستي"].includes(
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
