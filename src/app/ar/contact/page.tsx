import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";
import { Contact } from "@/components/contact";
import { SERVICES } from "@/lib/data/rawasi";
import { projects } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/ar/contact" },
  title: "تواصل معنا",
  description: "الهاتف والبريد وواتساب لخدمة عملاء رواسي العقارية في المملكة العربية السعودية.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string; service?: string; plot?: string }>;
}) {
  const q = await searchParams;
  const project = projects.find((p) => p.slug === q.project);
  const service = SERVICES.find((s) => s.slug === q.service);
  const plot =
    project?.slug === "ajdal" && q.plot && /^\d{1,4}$/.test(q.plot)
      ? "، القطعة " + q.plot + " في المخطط التوضيحي"
      : "";
  const subject = project ? project.title + plot : service?.title;
  return (
    <>
      <PageIntro
        title="تواصل معنا"
        description={
          subject
            ? "استفسارك عن " + subject
            : "للاستفسار عن مشروع، أو مناقشة فرصة استثمار أو شراكة، اختر وسيلة التواصل المناسبة لك."
        }
      />
      <Contact subject={subject} key={subject} />
    </>
  );
}
