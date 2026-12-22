import "../(site)/retal.css";
import "../experience.css";
import { RtHeader } from "@/components/retal/header";
import { RtFooter } from "@/components/retal/footer";
import { getCities, getProjects } from "@/lib/data/repository";

export default async function ArabicLayout({ children }: { children: React.ReactNode }) {
  const [cities, projects] = await Promise.all([getCities(), getProjects()]);
  return (
    <div className="rt" dir="rtl" lang="ar">
      <a className="rt-skip" href="#main">
        انتقل إلى المحتوى
      </a>
      <RtHeader cities={cities} projects={projects} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <RtFooter />
    </div>
  );
}
