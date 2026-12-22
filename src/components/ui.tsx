import Link from "next/link";
import Image from "next/image";
import { ArrowUpLeft, MapPin } from "lucide-react";
import { conceptualImageCaption, type Project, type MediaRecord } from "@/lib/content";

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
    <Link className={`button${secondary ? " secondary" : ""}${light ? " on-dark" : ""}`} href={href}>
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
        <Image src={src} alt={alt} fill priority={priority} sizes="(max-width: 768px) 100vw, 70vw" />
      </div>
      {caption && <figcaption>{conceptualImageCaption}</figcaption>}
    </figure>
  );
}
export function ProjectCard({ project, large = false }: { project: Project; large?: boolean }) {
  return (
    <article className="project-card" data-large={large}>
      <Link href={"/ar/projects/" + project.slug}>
        <div className="project-image">
          <Image
            src={project.image}
            alt=""
            fill
            sizes="(max-width:760px) 100vw, 45vw"
            style={{ objectPosition: project.imagePosition }}
          />
          <span className="view-mark">
            <ArrowUpLeft />
          </span>
        </div>
        <div className="spec">
          <div>
            <MapPin size={16} />
            {project.city}
            <span>{project.category}</span>
          </div>
          <h2>{project.title}</h2>
          <p>{project.type}</p>
        </div>
      </Link>
    </article>
  );
}
export function MediaCard({ item }: { item: MediaRecord }) {
  return (
    <article className="media-card">
      <Link href={item.href} className="media-image" aria-label={`اقرأ: ${item.title}`}>
        {item.image ? (
          <Image src={item.image} alt={item.title} fill sizes="(max-width:768px) 100vw, 40vw" />
        ) : (
          <span className="media-image-fallback" aria-hidden="true">
            رواسي
          </span>
        )}
      </Link>
      <div className="media-meta">
        <span>{item.category}</span>
        <span>{item.reading}</span>
      </div>
      <h3>
        <Link href={item.href}>{item.title}</Link>
      </h3>
      <p>{item.summary}</p>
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
    <section className="intro frame">
      <Breadcrumb current={current ?? title} />
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}
