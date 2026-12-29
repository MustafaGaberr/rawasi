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
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rawasi-sa.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "رواسي العقارية | ثبات الجذور واتساع الرؤية",
    template: "%s | رواسي العقارية",
  },
  description:
    "رواسي العقارية، شركة سعودية تأسست عام 2007 في الرياض: تطوير واستثمار وخدمات عقارية، ومشاريع في جدة والرياض والقصيم والدمام.",
  keywords: [
    "رواسي العقارية",
    "عقارات الرياض",
    "تطوير عقاري",
    "مشاريع سكنية",
    "أجدال جدة",
    "صناعية الشمال",
    "بالم هيلز",
    "مستودعات رواسي اللوجستية",
    "الدمام",
    "الاستثمار العقاري",
  ],
  authors: [{ name: "رواسي العقارية" }],
  creator: "رواسي العقارية",
  publisher: "رواسي العقارية",
  openGraph: {
    type: "website",
    locale: "ar_SA",
    siteName: "رواسي العقارية",
    url: SITE_URL,
    title: "رواسي العقارية | ثبات الجذور واتساع الرؤية",
    description: "مشاريع رواسي العقارية في جدة والرياض والقصيم والدمام، وخدمات التطوير والاستثمار وإدارة الممتلكات.",
    images: [{ url: "/images/rawasi/projects/p2-1.jpg", width: 1600, height: 900, alt: "مشروع أجدال جدة" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "رواسي العقارية",
    description: "تطوير واستثمار وخدمات عقارية في المملكة العربية السعودية.",
    images: ["/images/rawasi/projects/p2-1.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = { themeColor: "#0f2c59", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth">
      <body className={plex.variable}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "RealEstateAgent",
              name: "رواسي العقارية",
              url: SITE_URL,
              logo: `${SITE_URL}/images/rawasi/site/logo.png`,
              image: `${SITE_URL}/images/rawasi/projects/p2-1.jpg`,
              telephone: "+966112386090",
              email: "info@rawasi-sa.com",
              foundingDate: "2007",
              address: {
                "@type": "PostalAddress",
                addressLocality: "الرياض",
                addressCountry: "SA",
              },
              geo: { "@type": "GeoCoordinates", latitude: 24.804868, longitude: 46.624611 },
              areaServed: "SA",
              sameAs: [
                "https://instagram.com/rawasi_ksa",
                "https://twitter.com/rawasi_ksa",
                "https://youtube.com/@Rawasi_ksa",
              ],
            }),
          }}
        />
        {children}
      </body>
    </html>
  );
}
