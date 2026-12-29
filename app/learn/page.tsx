import type { Metadata } from "next";
import Link from "next/link";
import CardRow from "@/app/components/CardRow";
import StrategyChart from "@/app/components/StrategyChart";
import type { Card, Rank, Suit } from "@/app/types/game";
import lessons from "@/shared/lessons.json";

export const metadata: Metadata = { title: "Learn the rules" };

const SUITS: Suit[] = ["spades", "hearts", "clubs", "diamonds"];

// "?" is a face-down card
function exampleCards(ranks: string[], firstSuit: number): (Card | null)[] {
  return ranks.map((rank, i) =>
    rank === "?"
      ? null
      : { rank: rank as Rank, suit: SUITS[(firstSuit + i) % SUITS.length] }
  );
}

export default function LearnPage() {
  return (
    <div className="flex flex-col gap-12 pt-4">
      <h1 className="font-display text-4xl font-bold">Learn the rules</h1>

      {lessons.map(({ id, title, body, example }) => (
        <section key={id} id={id} className="flex flex-col gap-4">
          <h2 className="font-display text-2xl font-semibold">{title}</h2>
          {body.map((paragraph) => (
            <p key={paragraph} className="max-w-prose leading-relaxed">
              {paragraph}
            </p>
          ))}
          {example && (
            <figure className="flex flex-col gap-3 rounded-xl bg-felt p-5 text-white">
              <div className="flex flex-wrap gap-x-10 gap-y-4">
                {[
                  { label: "You", ranks: example.player, suit: 0 },
                  { label: "Dealer", ranks: example.dealer, suit: 2 },
                ]
                  .filter(({ ranks }) => ranks.length > 0)
                  .map(({ label, ranks, suit }) => (
                    <div key={label} className="flex flex-col items-start gap-2">
                      <span className="text-sm">{label}</span>
                      <CardRow isSmall cards={exampleCards(ranks, suit)} />
                    </div>
                  ))}
              </div>
              <figcaption>{example.caption}</figcaption>
            </figure>
          )}
        </section>
      ))}

      <section id="chart" className="flex flex-col gap-4">
        <h2 className="font-display text-2xl font-semibold">
          The strategy chart
        </h2>
        <p className="max-w-prose leading-relaxed">
          Find your hand on the left and the dealer&apos;s up card across the
          top. This chart is for the rules used here: 6 decks, the dealer stands
          on all 17s, and you can double after a split.
        </p>
        <StrategyChart />
      </section>

      <Link
        href="/practice"
        className="flex min-h-13 items-center justify-center rounded-lg bg-brand px-6 text-lg font-semibold text-on-brand"
      >
        Practice hands
      </Link>
    </div>
  );
}
