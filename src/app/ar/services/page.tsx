import type { Metadata } from "next";
import { PageIntro } from "@/components/ui";
import { ServiceList } from "@/components/service-list";

export const metadata: Metadata = {
  alternates: { canonical: "/ar/services" },
  title: "خدماتنا",
  description:
    "خدمات رواسي في الاستثمار والتطوير العقاري والتسويق وإدارة الممتلكات والمرافق والصناديق والمحافظ العقارية.",
};

export default function Services() {
  return (
    <>
      <PageIntro
        title="خدماتنا"
        description="عشر خدمات تبدأ بدراسة الفرصة واختيار الأرض، وتمتد إلى تسويق العقار وإدارة مرافقه."
      />
      <ServiceList />
    </>
  );
}
