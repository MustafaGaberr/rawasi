"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import type { Service } from "@/lib/data/rawasi";

export type ServiceGroupDef = {
  num: string;
  title: string;
  slugs: readonly string[];
};

export const HOME_SERVICE_GROUPS: readonly ServiceGroupDef[] = [
  {
    num: "01",
    title: "دراسة الفرصة والاستثمار",
    slugs: ["s6", "s1", "s5"],
  },
  {
    num: "02",
    title: "التطوير والتنفيذ",
    slugs: ["s2", "s9"],
  },
  {
    num: "03",
    title: "التسويق والوساطة",
    slugs: ["s3", "s10"],
  },
  {
    num: "04",
    title: "إدارة الأصول",
    slugs: ["s4", "s7", "s8"],
  },
] as const;

type Props = {
  services: Service[];
};

export function HomeServices({ services }: Props) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 699px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const bySlug = new Map(services.map((s) => [s.slug, s]));
  const groups = HOME_SERVICE_GROUPS.map((group) => ({
    ...group,
    items: group.slugs
      .map((slug) => bySlug.get(slug))
      .filter((item): item is Service => Boolean(item)),
  }));

  return (
    <section className="home-services" aria-labelledby="home-services-title">
      <div className="frame">
        <div className="spread-head home-services-head">
          <div>
            <p className="kicker">خدماتنا</p>
            <h2 id="home-services-title">كيف نخدم مشروعك؟</h2>
          </div>
          <Link href="/ar/services" className="line-link">
            جميع الخدمات <ArrowUpLeft size={19} aria-hidden="true" />
          </Link>
        </div>

        {isMobile ? (
          <div className="hs-disclosures">
            {groups.map((group, idx) => (
              <details
                key={group.num}
                className="hs-disclosure"
                open={idx === 0}
              >
                <summary className="hs-summary">
                  <span className="hs-summary-meta">
                    <span className="hs-num" dir="ltr">
                      {group.num}
                    </span>
                    <span className="hs-group-title">{group.title}</span>
                  </span>
                  <span className="hs-toggle" aria-hidden="true" />
                </summary>
                <ul className="hs-list">
                  {group.items.map((service) => (
                    <li key={service.slug} className="hs-item">
                      <Link
                        href={`/ar/services#${service.slug}`}
                        className="hs-link"
                      >
                        <span className="hs-link-text">{service.title}</span>
                        <ArrowUpLeft
                          size={17}
                          className="hs-arrow"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        ) : (
          <div className="hs-columns">
            {groups.map((group) => (
              <div key={group.num} className="hs-col">
                <div className="hs-col-head">
                  <span className="hs-num" dir="ltr">
                    {group.num}
                  </span>
                  <h3 className="hs-group-title">{group.title}</h3>
                </div>
                <ul className="hs-list">
                  {group.items.map((service) => (
                    <li key={service.slug} className="hs-item">
                      <Link
                        href={`/ar/services#${service.slug}`}
                        className="hs-link"
                      >
                        <span className="hs-link-text">{service.title}</span>
                        <ArrowUpLeft
                          size={17}
                          className="hs-arrow"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
