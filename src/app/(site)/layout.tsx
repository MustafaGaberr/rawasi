import type { Metadata } from "next";
import { Aref_Ruqaa, Readex_Pro } from "next/font/google";
import "./retal.css";
import { RtHeader } from "@/components/retal/header";
import { getCities, getProjects } from "@/lib/data/repository";
import { RtFooter } from "@/components/retal/footer";

const readex = Readex_Pro({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--rt-font",
  display: "swap",
});

const ruqaa = Aref_Ruqaa({ subsets: ["arabic", "latin"], weight: ["400", "700"], variable: "--rt-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "رواسي العقارية", template: "%s | رواسي العقارية" },
  robots: { index: false, follow: false },
};

export default async function RetalLayout({ children }: { children: React.ReactNode }) {
  const [cities, projects] = await Promise.all([getCities(), getProjects()]);
  return (
    <div className={`rt ${readex.variable} ${ruqaa.variable}`} dir="rtl" lang="ar">
      <RtHeader cities={cities} projects={projects} />
      <main id="main">{children}</main>
      <RtFooter />
    </div>
  );
}
