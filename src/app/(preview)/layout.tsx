import "../(site)/retal.css";
import "./preview-skin.css";
import { RtHeader } from "@/components/retal/header";
import { RtFooter } from "@/components/retal/footer";
import { getCities, getProjects } from "@/lib/data/repository";

export const metadata = {
  title: "معاينة الرئيسية — الاتجاه الجديد",
  robots: { index: false, follow: false },
};

// Same shell as the live site (src/app/ar/layout.tsx): transparent header over the hero, navy footer.
// `pvskin` is the only hook the new styles hang from, so nothing outside this route changes.
export default async function PreviewLayout({ children }: { children: React.ReactNode }) {
  const [cities, projects] = await Promise.all([getCities(), getProjects()]);
  return (
    <div className="rt pvskin" dir="rtl" lang="ar">
      <a className="rt-skip" href="#main">
        انتقل إلى المحتوى
      </a>
      <RtHeader cities={cities} projects={projects} />
      <main id="main">{children}</main>
      <RtFooter />
    </div>
  );
}
