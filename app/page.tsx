"use client";

import Link from "next/link";
import DailyBonus from "./components/DailyBonus";
import { formatChips } from "./lib/labels";
import { useStoredData } from "./lib/storage";

const PATHS = [
  {
    href: "/learn",
    title: "Learn the rules",
    text: "Nine short lessons, plus the full strategy chart.",
  },
  {
    href: "/practice",
    title: "Practice hands",
    text: "One hand at a time. Pick a move and see if it's the right one.",
  },
  {
    href: "/game",
    title: "Play a table",
    text: "Full rounds against the dealer with free chips and a coach.",
  },
];

export default function Home() {
  const data = useStoredData();
  const moves = data
    ? data.stats.strategyFollowed + data.stats.strategyDeviated
    : 0;

  return (
    <div className="flex flex-col gap-8 pt-6 sm:pt-12">
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-4xl font-bold text-balance sm:text-5xl">
          Learn to play blackjack by the book
        </h1>
        <p className="max-w-xl text-lg text-muted">
          Start with the rules, practice until the right move is automatic, then
          take a seat.
        </p>
      </div>

      <ul className="divide-y divide-line border-y border-line">
        {PATHS.map(({ href, title, text }) => (
          <li key={href}>
            <Link href={href} className="group flex items-center gap-4 py-5">
              <span className="flex flex-1 flex-col gap-1">
                <span className="font-display text-2xl font-semibold group-hover:text-brand">
                  {title}
                </span>
                <span className="text-muted">{text}</span>
              </span>
              <span aria-hidden className="text-2xl text-brand">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {data && (
        <section className="flex flex-col gap-4" aria-label="Your progress">
          <dl className="grid grid-cols-3 gap-4">
            <Stat label="Chips" value={formatChips(data.currency.balance)} />
            <Stat
              label="Rounds played"
              value={formatChips(data.stats.gamesPlayed)}
            />
            <Stat
              label="Moves by the book"
              value={
                moves > 0
                  ? `${Math.round((data.stats.strategyFollowed / moves) * 100)}%`
                  : "–"
              }
            />
          </dl>
          <DailyBonus />
        </section>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-display text-2xl font-semibold lining-nums tabular-nums">
        {value}
      </dd>
    </div>
  );
}
