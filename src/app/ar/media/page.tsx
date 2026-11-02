import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { PageIntro, EditorialImage } from "@/components/ui";
import { MediaBrowser } from "@/components/media-browser";
export const metadata: Metadata = { title: "المركز الإعلامي" };
export default function Media() {
  return (
    <>
      <PageIntro
        title="حكايات المكان. ورؤى الغد."
        current="المركز الإعلامي"
        description="مساحة مقترحة لأخبار رواسي ومشاريعها، وللأفكار التي تشكل علاقتنا بالعمارة والحياة."
      />
      <section className="container media-feature">
        <Link className="feature-image-link" href="/ar/media/sample-article">
          <EditorialImage
            src="/images/hero.webp"
            alt="مشهد معماري توضيحي لمقال تجريبي"
            priority
            caption={false}
          />
        </Link>
        <div className="feature-story">
          <span className="editorial-label">قراءة في المكان</span>
          <h2>
            <Link href="/ar/media/sample-article">
              الإنسان أولًا..
              <br />
              قراءة في تفاصيل المكان
            </Link>
          </h2>
          <p>
            كيف يلتقي التخطيط المدروس مع احتياجات الحياة اليومية لصناعة تجربة
            سكنية أكثر اتزانًا؟
          </p>
          <Link href="/ar/media/sample-article" className="text-link">
            اقرأ النموذج التحريري
            <ArrowUpLeft size={19} aria-hidden="true" />
          </Link>
          <span className="demo-copy">مقال تجريبي · ليس خبرًا منشورًا</span>
        </div>
      </section>
      <MediaBrowser />
    </>
  );
}
