import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro, SectionHeading, ActionLink } from "@/components/ui";
import { PARTNERS } from "@/lib/data/rawasi";

export const metadata: Metadata = {
  alternates: { canonical: "/ar/partners" },
  title: "شركاؤنا",
  description:
    "شراكات رواسي العقارية في صناعة العقارات: جهات تمويلية ومطورون ومستشارون يعملون معنا على مشاريع الشركة في المملكة.",
};

export default function Partners() {
  return (
    <>
      <PageIntro
        title="شركاؤنا"
        current="شركاؤنا"
        description="استكشف شراكاتنا الموثوقة في صناعة العقارات، حيث نعرض إرثًا من التفوق والابتكار."
      />
      <section className="container section-space">
        <div className="partners-grid">
          {PARTNERS.map((p) => (
            <div className="partner-card" key={p.logo}>
              <Image
                src={p.logo}
                alt="شعار أحد شركاء رواسي العقارية"
                width={280}
                height={160}
                sizes="(max-width: 768px) 45vw, 20vw"
              />
            </div>
          ))}
        </div>
      </section>
      <section className="container section-space">
        <SectionHeading
          title="شراكة تبني قيمة"
          description="نعمل مع جهات تمويلية ومطورين ومستشارين لتقديم منتجات عقارية متكاملة، من الدراسة إلى التسليم."
        />
        <ActionLink href="/ar/contact" secondary>
          تحدث مع فريق رواسي
        </ActionLink>
      </section>
    </>
  );
}
