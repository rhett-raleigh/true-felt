"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const ORDER = ["system", "light", "dark"] as const;
type Theme = (typeof ORDER)[number];

const ICONS: Record<Theme, React.ReactNode> = {
  system: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />
    </>
  ),
  dark: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />,
};

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // The stored theme isn't known during server rendering
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const current: Theme = mounted ? ((theme as Theme) ?? "system") : "system";
  const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${current}. Switch to ${next}.`}
      className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:text-ink"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {ICONS[current]}
      </svg>
    </button>
  );
}
