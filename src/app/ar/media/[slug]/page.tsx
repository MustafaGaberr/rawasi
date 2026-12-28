import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb, EditorialImage, MediaCard, ActionLink } from "@/components/ui";
import { ARTICLES } from "@/lib/articles";
import { formatDate, media } from "@/lib/content";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) return { title: "مقال" };
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/ar/media/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      images: article.image ? [article.image] : undefined,
    },
  };
}

export default async function Article({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();
  const related = media.filter((m) => m.id !== slug).slice(0, 2);
  return (
    <>
      <header className="container article-header">
        <Breadcrumb
          current={article.title}
          parent={{ label: "المركز الإعلامي", href: "/ar/media" }}
        />
        <div className="article-labels">
          <span>{article.category}</span>
          <span>رواسي العقارية</span>
        </div>
        <h1>{article.title}</h1>
        <p>{article.excerpt}</p>
        <div className="article-meta">
          <span>{formatDate(article.date)}</span>
          <span>المركز الإعلامي</span>
        </div>
      </header>
      {article.image && (
        <div className="container article-cover">
          <EditorialImage
            src={article.image}
            alt={article.title}
            priority
            caption={false}
          />
        </div>
      )}
      <article className="article-body">
        {article.body.map((p, i) => (
          <p key={i} className={i === 0 ? "article-lead" : undefined}>
            {p}
          </p>
        ))}
        <div className="article-end">
          <span>
            المصدر:{" "}
            <a href={article.sourceUrl} target="_blank" rel="noreferrer">
              الموقع الرسمي لرواسي العقارية
            </a>
          </span>
        </div>
      </article>
      {related.length > 0 && (
        <section className="container section-space article-related">
          <h2 className="related-heading">أخبار ذات صلة</h2>
          <div className="related-grid">
            {related.map((m) => (
              <MediaCard item={m} key={m.id} />
            ))}
          </div>
        </section>
      )}
      <div className="container article-footer-nav">
        <ActionLink href="/ar/media" secondary>
          العودة إلى المركز الإعلامي
        </ActionLink>
      </div>
    </>
  );
}
