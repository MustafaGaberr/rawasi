import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";
import { ProjectBrowser } from "@/components/project-browser";
import { projects } from "@/lib/content";

export const metadata: Metadata = {
  title: "مشاريعنا",
  alternates: { canonical: "/ar/projects" },
  description: "اكتشف أجدال جدة وأبيان نورث وصناعية الشمال وبالم هيلز ومستودعات رواسي اللوجستية على خريطة مشاريع رواسي.",
};

export default async function Projects({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const params = await searchParams;
  const category = projects.some((p) => p.category === params.category) ? params.category : "";
  const city = projects.some((p) => p.city === params.city) ? params.city : "";
  const type = projects.some((p) => p.type === params.type) ? params.type : "";
  return (
    <>
      <PageIntro
        title="مشاريعنا"
        description="من مجمّعات جدة السكنية إلى صناعية الشمال في الرياض ومخطط بالم هيلز في القصيم ومستودعات رواسي اللوجستية في الدمام."
      />
      <ProjectBrowser
        key={[category, city, type].join()}
        initialCategory={category}
        initialCity={city}
        initialType={type}
      />
    </>
  );
}
