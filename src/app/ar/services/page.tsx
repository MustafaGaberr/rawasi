import type { Metadata } from "next";
import { PageIntro, SectionHeading, ActionLink } from "@/components/ui";
import { Contact } from "@/components/contact";
import { SERVICES } from "@/lib/data/rawasi";

export const metadata: Metadata = {
  alternates: { canonical: "/ar/services" },
  title: "خدماتنا",
  description:
    "خدمات رواسي العقارية: الاستثمار العقاري، التطوير العقاري، التسويق العقاري، إدارة الممتلكات، إدارة صناديق التمويل، الدراسات، إدارة المرافق، إدارة المشاريع والوساطة العقارية.",
};

export default function Services() {
  return (
    <>
      <PageIntro
        title="خدماتنا المتميزة: الجودة والاحتراف في كل جانب عقاري"
        current="خدماتنا"
        description="عشر خدمات تغطي رحلة الأصل العقاري من دراسة الفرصة إلى إدارة المرفق، بفريق يعمل وفق معايير واضحة في كل مرحلة."
      />
      <section className="container section-space">
        <div className="services-grid">
          {SERVICES.map((s, i) => (
            <article className="service-card" id={s.slug} key={s.slug}>
              <span className="service-index">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2>{s.title}</h2>
              {s.body.map((p, k) => (
                <p key={k}>{p}</p>
              ))}
            </article>
          ))}
        </div>
      </section>
      <section className="container section-space">
        <SectionHeading
          title="تبحث عن خدمة محددة؟"
          description="فريق رواسي يجيب على استفساراتك حول الخدمات والمشاريع في الرياض."
        />
        <ActionLink href="/ar/contact">تواصل معنا</ActionLink>
      </section>
      <Contact />
    </>
  );
}
