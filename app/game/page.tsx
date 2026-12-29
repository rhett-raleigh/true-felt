"use client";

import ActionButtons from "@/app/components/ActionButtons";
import BettingControls from "@/app/components/BettingControls";
import DailyBonus from "@/app/components/DailyBonus";
import Feedback from "@/app/components/Feedback";
import GameTable from "@/app/components/GameTable";
import { chipsLeft, Move, useGame } from "@/app/context/GameContext";
import { legalActions } from "@/app/lib/gameEngine";
import { ACTION_LABELS, formatChips } from "@/app/lib/labels";
import { setHintsEnabled, useStoredData } from "@/app/lib/storage";
import { getRecommendation } from "@/app/lib/strategy";

export default function GamePage() {
  const { round, moves, bet, setBet, deal, act, leaveTable } = useGame();
  const data = useStoredData();
  if (!data) return null;

  const { balance } = data.currency;
  const { hintsEnabled } = data.settings;
  const available = chipsLeft(balance, round);
  const legal = round ? legalActions(round, available) : [];
  const recommendation =
    round && legal.length > 0
      ? getRecommendation(
          round.hands[round.activeHand].cards,
          round.dealer[0],
          legal
        )
      : null;
  const lastMove = moves.at(-1);

  const handleNextRound = (): void => {
    if (bet > balance) setBet(0);
    leaveTable();
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 pt-2">
      <h1 className="sr-only">Play</h1>
      <div className="flex items-center justify-between">
        <p className="font-display text-xl font-semibold lining-nums tabular-nums">
          {formatChips(available)} chips
        </p>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            className="size-5 accent-brand"
            checked={hintsEnabled}
            onChange={(event) => setHintsEnabled(event.target.checked)}
          />
          Show hints
        </label>
      </div>

      <GameTable round={round} />

      {!round && (
        <>
          <BettingControls
            balance={balance}
            bet={bet}
            onBetChange={setBet}
            onDeal={deal}
          />
          <DailyBonus />
        </>
      )}

      {round && recommendation && (
        <>
          <ActionButtons
            legal={legal}
            recommended={hintsEnabled ? recommendation.action : undefined}
            onAction={act}
          />
          <div aria-live="polite" className="flex min-h-24 flex-col gap-3">
            {hintsEnabled ? (
              <div>
                <p className="font-semibold">
                  The book says {ACTION_LABELS[recommendation.action].toLowerCase()}
                </p>
                <p>{recommendation.reason}</p>
              </div>
            ) : (
              lastMove && <Feedback move={lastMove} />
            )}
          </div>
        </>
      )}

      {round?.phase === "settled" && (
        <>
          <div aria-live="polite" className="flex flex-col gap-3">
            <p className="font-display text-2xl font-semibold">
              {resultText(round.net)}
            </p>
            <RoundReview moves={moves} />
          </div>
          <button
            type="button"
            onClick={handleNextRound}
            className="min-h-13 rounded-lg bg-brand text-lg font-semibold text-on-brand"
          >
            Next round
          </button>
        </>
      )}
    </div>
  );
}

function resultText(net: number): string {
  if (net > 0) return `You win ${formatChips(net)}`;
  if (net < 0) return `You lose ${formatChips(-net)}`;
  return "You break even";
}

function RoundReview({ moves }: { moves: Move[] }) {
  if (moves.length === 0) {
    return <p>The round ended on the deal, so there was nothing to decide.</p>;
  }

  const mistakes = moves.filter((move) => !move.isCorrect);
  if (mistakes.length === 0) {
    return <p>You played this round by the book.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {mistakes.map((move, index) => (
        <li key={index}>
          <p className="text-sm text-muted">You had {move.situation}</p>
          <Feedback move={move} />
        </li>
      ))}
    </ul>
  );
}
