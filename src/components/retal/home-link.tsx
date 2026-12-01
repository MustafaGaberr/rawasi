"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

/** Link to the homepage. On the homepage itself it scrolls to the top instead of reloading. */
export function HomeLink({ onClick, children, ...rest }: Omit<ComponentProps<typeof Link>, "href">) {
  const path = usePathname();
  return (
    <Link
      href="/"
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (path === "/") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }
      }}
    >
      {children}
    </Link>
  );
}
