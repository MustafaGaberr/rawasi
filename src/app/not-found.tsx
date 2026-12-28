import "./(site)/retal.css";
import "./experience.css";
import { ActionLink } from "@/components/ui";
import { RtHeader } from "@/components/retal/header";
import { RtFooter } from "@/components/retal/footer";
import { getCities, getProjects } from "@/lib/data/repository";

export default async function NotFound() {
  const [cities, projects] = await Promise.all([getCities(), getProjects()]);
  return (
    <div className="rt" dir="rtl" lang="ar">
      <RtHeader cities={cities} projects={projects} />
      <main id="main" className="not-found-shell">
        <div className="frame">
          <div className="not-found-card">
            <span className="not-found-code" aria-hidden="true">
              404
            </span>
            <h1>الصفحة غير موجودة</h1>
            <p>تعذّر العثور على الصفحة المطلوبة. يمكنك العودة إلى الرئيسية أو استكشاف مشاريع رواسي.</p>
            <div className="not-found-actions">
              <ActionLink href="/ar">العودة إلى الرئيسية</ActionLink>
              <ActionLink href="/ar/projects" secondary>
                استكشف المشاريع
              </ActionLink>
            </div>
          </div>
        </div>
      </main>
      <RtFooter />
    </div>
  );
}
