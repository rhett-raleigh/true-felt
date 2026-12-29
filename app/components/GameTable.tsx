import type { Card, Round } from "@/app/types/game";
import {
  describeTotal,
  describeUpCard,
  formatChips,
  OUTCOME_LABELS,
} from "@/app/lib/labels";
import CardRow from "./CardRow";

export default function GameTable({ round }: { round: Round | null }) {
  if (!round) {
    return (
      <div className="flex min-h-80 items-center justify-center rounded-2xl bg-felt p-6 text-center text-white">
        <p className="font-display text-2xl font-semibold text-balance">
          Blackjack pays 3 to 2. Dealer stands on all 17s.
        </p>
      </div>
    );
  }

  const isSettled = round.phase === "settled";
  const isSplit = round.hands.length > 1;
  const dealerCards: (Card | null)[] = isSettled
    ? round.dealer
    : [round.dealer[0], null];

  return (
    <div className="flex min-h-80 flex-col items-center justify-between gap-6 rounded-2xl bg-felt px-3 py-5 text-white">
      <div className="flex flex-col items-center gap-2">
        <span>
          {isSettled
            ? `Dealer has ${describeTotal(round.dealer)}`
            : `Dealer shows ${describeUpCard(round.dealer[0])}`}
        </span>
        <CardRow cards={dealerCards} />
      </div>

      <div className="flex flex-wrap items-end justify-center gap-x-4 gap-y-3">
        {round.hands.map((hand, index) => {
          const isActive = !isSettled && index === round.activeHand;
          return (
            <div
              key={index}
              aria-current={isActive && isSplit ? "true" : undefined}
              className={`flex flex-col items-center gap-2 rounded-xl p-2 ${
                isSplit && isActive ? "ring-2 ring-chip" : ""
              } ${isSplit && !isActive && !isSettled ? "opacity-70" : ""}`}
            >
              <CardRow cards={hand.cards} isSmall={isSplit} />
              <span>
                {isSplit ? `Hand ${index + 1}:` : "You have"}{" "}
                {describeTotal(hand.cards)}
              </span>
              <span className="text-sm tabular-nums">
                {hand.outcome
                  ? OUTCOME_LABELS[hand.outcome]
                  : `Bet ${formatChips(hand.bet)}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
