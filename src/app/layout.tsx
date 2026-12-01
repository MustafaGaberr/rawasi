import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
const plex = localFont({
  src: [
    {
      path: "../../public/fonts/plex-arabic-light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/fonts/plex-arabic-regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/plex-arabic-semibold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/plex-arabic-bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-arabic",
  display: "swap",
  preload: false,
});
export const metadata: Metadata = {
  title: {
    default: "رواسي العقارية | ثبات الجذور واتساع الرؤية",
    template: "%s | رواسي العقارية",
  },
  description:
    "تصور بصري أولي للمنصة الرقمية لشركة رواسي العقارية. استكشف الشركة والمشاريع وتجربة المخطط التفاعلي التوضيحية.",
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "ar_SA",
    siteName: "رواسي العقارية",
    title: "رواسي العقارية | ثبات الجذور واتساع الرؤية",
    description: "المنصة الرقمية لشركة رواسي العقارية: الشركة والمشاريع والمخطط التفاعلي.",
  },
};
export const viewport: Viewport = { themeColor: "#0f2c59", width: "device-width", initialScale: 1 };
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={plex.variable}>{children}</body>
    </html>
  );
}
