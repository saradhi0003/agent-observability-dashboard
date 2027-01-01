"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/sessions", label: "Sessions" },
  { href: "/failures", label: "Failures" },
  { href: "/tools", label: "Tools" },
  { href: "/handoffs", label: "Hand-offs" },
];

export function NavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const suffix = searchParams.toString() ? `?${searchParams.toString()}` : "";

  return (
    <nav className="flex flex-row flex-wrap gap-1 lg:flex-col">
      {LINKS.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname === link.href ||
              pathname.startsWith(`${link.href}/`) ||
              (link.href === "/sessions" && pathname.startsWith("/traces/"));
        return (
          <Link
            key={link.href}
            href={`${link.href}${suffix}`}
            className={`rounded-lg px-3 py-2 text-sm ${
              active
                ? "bg-teal-300/12 text-teal-200"
                : "text-[var(--muted)] hover:bg-white/4 hover:text-white"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
