"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  { href: "/learn", label: "Learn" },
  { href: "/practice", label: "Practice" },
  { href: "/game", label: "Play" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="mx-auto flex h-16 w-full max-w-3xl items-center gap-1 px-4">
      <Link
        href="/"
        className="mr-auto flex min-h-11 items-center whitespace-nowrap font-display text-xl font-bold"
      >
        True Felt
      </Link>
      <nav className="flex" aria-label="Main">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="flex min-h-11 items-center px-2 text-muted underline-offset-8 decoration-2 hover:text-ink aria-[current]:font-semibold aria-[current]:text-ink aria-[current]:underline sm:px-3"
          >
            {label}
          </Link>
        ))}
      </nav>
      <ThemeToggle />
    </header>
  );
}
