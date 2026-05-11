"use client";

import Link from "next/link";

interface BreadcrumbProps {
  slug: string[];
}

function slugHref(segments: string[]): string {
  if (segments.length === 0) return "/";
  return "/" + segments.map(encodeURIComponent).join("/");
}

export default function Breadcrumb({ slug }: BreadcrumbProps) {
  const crumbs = [
    { label: "Home", href: "/", isLast: slug.length === 0 },
    ...slug.map((name, i) => ({
      label: name,
      href: slugHref(slug.slice(0, i + 1)),
      isLast: i === slug.length - 1,
    })),
  ];

  return (
    <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-500">
      {crumbs.map((c, i) => (
        <span key={c.href} className="flex items-center gap-2">
          {i > 0 && <span className="text-gray-300">/</span>}
          {c.isLast ? (
            <span className="text-gray-900">{c.label}</span>
          ) : (
            <Link href={c.href} className="hover:text-gray-900">
              {c.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
