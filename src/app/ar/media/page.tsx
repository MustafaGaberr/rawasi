import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpLeft } from "lucide-react";
import { PageIntro } from "@/components/ui";
import { MediaBrowser } from "@/components/media-browser";
import { ARTICLES } from "@/lib/articles";
import { formatDate } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/ar/media" },
  title: "المركز الإعلامي",
  description:
    "أخبار رواسي العقارية واتفاقياتها ومشاريعها ومزاداتها، كما نُشرت على الموقع الرسمي.",
};

export default function Media() {
  const feature = ARTICLES[0];
  return (
    <>
      <PageIntro
        title="المركز الإعلامي"
        current="المركز الإعلامي"
        description="أخبار رواسي العقارية: الاتفاقيات، إطلاق المشاريع، المزادات، وقنوات التواصل مع العملاء."
      />
      {feature && (
        <section className="container media-feature">
          <Link className="feature-image-link" href={`/ar/media/${feature.slug}`}>
            {feature.image ? (
              <span className="feature-image-frame">
                <Image
                  src={feature.image}
                  alt={feature.title}
                  fill
                  priority
                  sizes="(max-width: 900px) 100vw, 60vw"
                />
              </span>
            ) : (
              <span className="feature-image-frame feature-image-fallback" aria-hidden="true">
                رواسي
              </span>
            )}
          </Link>
          <div className="feature-story">
            <span className="editorial-label">
              {feature.category} · {formatDate(feature.date)}
            </span>
            <h2>
              <Link href={`/ar/media/${feature.slug}`}>{feature.title}</Link>
            </h2>
            <p>{feature.excerpt}</p>
            <Link href={`/ar/media/${feature.slug}`} className="text-link">
              اقرأ الخبر
              <ArrowUpLeft size={19} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}
      <MediaBrowser />
    </>
  );
}
