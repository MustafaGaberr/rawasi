import Link from "next/link";
import Image from "next/image";
import { ArrowUpLeft, MapPin } from "lucide-react";
import {
  conceptualImageCaption,
  type Project,
  type MediaRecord,
} from "@/lib/content";

export function SectionHeading({
  title,
  description,
  light = false,
}: {
  title: string;
  description?: string;
  light?: boolean;
}) {
  return (
    <div className={`section-heading${light ? " light" : ""}`}>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
export function ActionLink({
  href,
  children,
  secondary = false,
  light = false,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
  light?: boolean;
}) {
  return (
    <Link
      className={`button${secondary ? " secondary" : ""}${light ? " on-dark" : ""}`}
      href={href}
    >
      {children}
      <ArrowUpLeft size={19} aria-hidden="true" />
    </Link>
  );
}
export function EditorialImage({
  src,
  alt,
  className = "",
  priority = false,
  caption = true,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  caption?: boolean;
}) {
  return (
    <figure className={`editorial-image ${className}`}>
      <div className="image-frame">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 70vw"
        />
      </div>
      {caption && <figcaption>{conceptualImageCaption}</figcaption>}
    </figure>
  );
}
export function ProjectCard({
  project,
  large = false,
}: {
  project: Project;
  large?: boolean;
}) {
  return (
    <article className={`project-card ${large ? "large" : ""}`}>
      <Link
        className="project-image"
        href={`/ar/projects/${project.slug}`}
        aria-label={`استكشف ${project.title}`}
      >
        <Image
          src={project.image}
          alt={`مشهد معماري توضيحي لفئة ${project.category}، ليس صورة للمشروع`}
          loading={project.slug === "ajdal" ? "eager" : "lazy"}
          fill
          sizes={
            large
              ? "(max-width: 768px) 100vw, 65vw"
              : "(max-width: 768px) 100vw, 45vw"
          }
          style={{ objectPosition: project.imagePosition }}
        />
        <span className="image-category">{project.category}</span>
        <span className="image-disclaimer">صورة توضيحية</span>
        <span className="round-arrow">
          <ArrowUpLeft aria-hidden="true" size={23} />
        </span>
      </Link>
      <div className="project-meta">
        <span>
          <MapPin size={14} aria-hidden="true" />
          {project.city}
        </span>
        <span>{project.type}</span>
      </div>
      <h3>
        <Link href={`/ar/projects/${project.slug}`}>{project.title}</Link>
      </h3>
      <p>{project.description}</p>
    </article>
  );
}
export function MediaCard({ item }: { item: MediaRecord }) {
  return (
    <article className="media-card">
      <Link
        href={`/ar/media/sample-article?story=${item.id}`}
        className="media-image"
        aria-label={`قراءة النموذج: ${item.title}`}
      >
        <Image
          src={item.image}
          alt="صورة معمارية توضيحية للمحتوى التجريبي"
          fill
          sizes="(max-width:768px) 100vw, 40vw"
        />
        {item.category === "فيديو" && (
          <span className="video-label">معاينة تصميمية</span>
        )}
      </Link>
      <div className="media-meta">
        <span>{item.category}</span>
        <span>{item.reading}</span>
      </div>
      <h3>
        <Link href={`/ar/media/sample-article?story=${item.id}`}>
          {item.title}
        </Link>
      </h3>
      <p>{item.summary}</p>
      <span className="demo-copy">محتوى تحريري تجريبي</span>
    </article>
  );
}
export function Breadcrumb({
  current,
  parent,
}: {
  current: string;
  parent?: { label: string; href: string };
}) {
  return (
    <nav aria-label="مسار التنقل" className="breadcrumb">
      <Link href="/ar">الرئيسية</Link>
      <span>/</span>
      {parent && (
        <>
          <Link href={parent.href}>{parent.label}</Link>
          <span>/</span>
        </>
      )}
      <span aria-current="page">{current}</span>
    </nav>
  );
}
export function PageIntro({
  title,
  description,
  current,
}: {
  title: string;
  description: string;
  current?: string;
}) {
  return (
    <section className="page-intro container">
      <Breadcrumb current={current ?? title} />
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}
