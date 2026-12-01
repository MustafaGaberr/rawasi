import type { Metadata } from "next";
import { Readex_Pro } from "next/font/google";
import "./retal.css";
import { RtHeader } from "@/components/retal/header";
import { RtFooter } from "@/components/retal/footer";

const readex = Readex_Pro({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--rt-font",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "رواسي العقارية", template: "%s | رواسي العقارية" },
  robots: { index: false, follow: false },
};

export default function RetalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`rt ${readex.variable}`} dir="rtl" lang="ar">
      <RtHeader />
      <main id="main">{children}</main>
      <RtFooter />
    </div>
  );
}
