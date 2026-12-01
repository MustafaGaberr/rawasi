import type { Metadata } from "next";
import "./retal.css";
import { RtHeader } from "@/components/retal/header";
import { getCities, getProjects } from "@/lib/data/repository";
import { RtFooter } from "@/components/retal/footer";


export const metadata: Metadata = {
  title: { default: "رواسي العقارية", template: "%s | رواسي العقارية" },
  robots: { index: false, follow: false },
};

export default async function RetalLayout({ children }: { children: React.ReactNode }) {
  const [cities, projects] = await Promise.all([getCities(), getProjects()]);
  return (
    <div className={`rt`} dir="rtl" lang="ar">
      <a className="rt-skip" href="#main">انتقل إلى المحتوى</a>
      <RtHeader cities={cities} projects={projects} />
      <main id="main">{children}</main>
      <RtFooter />
    </div>
  );
}
