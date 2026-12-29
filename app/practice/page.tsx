"use client";

import { useState } from "react";
import ActionButtons from "@/app/components/ActionButtons";
import CardRow from "@/app/components/CardRow";
import Feedback from "@/app/components/Feedback";
import { isPair } from "@/app/lib/gameEngine";
import { describeTotal } from "@/app/lib/labels";
import {
  dealPracticeHand,
  PracticeHand,
  PracticeKind,
} from "@/app/lib/practice";
import { updateStoredData, useStoredData } from "@/app/lib/storage";
import { getRecommendation } from "@/app/lib/strategy";
import type { GameAction, MoveFeedback } from "@/app/types/game";

const KINDS: { kind: PracticeKind; label: string }[] = [
  { kind: "all", label: "All" },
  { kind: "hard", label: "Hard" },
  { kind: "soft", label: "Soft" },
  { kind: "pairs", label: "Pairs" },
];

export default function PracticePage() {
  // Hands are random, so wait for the browser before dealing the first one
  const data = useStoredData();
  return data ? <Practice bestStreak={data.practice.bestStreak} /> : null;
}

function Practice({ bestStreak }: { bestStreak: number }) {
  const [kind, setKind] = useState<PracticeKind>("all");
  const [hand, setHand] = useState<PracticeHand>(() => dealPracticeHand("all"));
  const [handNumber, setHandNumber] = useState(0);
  const [answer, setAnswer] = useState<MoveFeedback | null>(null);
  const [streak, setStreak] = useState(0);

  const { cards, upCard } = hand;
  const legal: GameAction[] = isPair(cards)
    ? ["hit", "stand", "double", "split", "surrender"]
    : ["hit", "stand", "double", "surrender"];

  const nextHand = (nextKind: PracticeKind): void => {
    setHand(dealPracticeHand(nextKind));
    setHandNumber(handNumber + 1);
    setAnswer(null);
  };

  const handleAnswer = (played: GameAction): void => {
    const book = getRecommendation(cards, upCard, legal);
    const isCorrect = played === book.action;
    const newStreak = isCorrect ? streak + 1 : 0;

    setAnswer({ played, book: book.action, reason: book.reason, isCorrect });
    setStreak(newStreak);
    updateStoredData((stored) => ({
      ...stored,
      practice: {
        answered: stored.practice.answered + 1,
        correct: stored.practice.correct + (isCorrect ? 1 : 0),
        bestStreak: Math.max(stored.practice.bestStreak, newStreak),
      },
    }));
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 pt-2">
      <h1 className="sr-only">Practice</h1>
      <div className="flex rounded-lg border border-line" role="group" aria-label="Kind of hand">
        {KINDS.map((option) => (
          <button
            key={option.kind}
            type="button"
            aria-pressed={kind === option.kind}
            onClick={() => {
              setKind(option.kind);
              nextHand(option.kind);
            }}
            className="flex-1 rounded-lg text-muted aria-pressed:bg-surface aria-pressed:font-semibold aria-pressed:text-ink"
          >
            {option.label}
          </button>
        ))}
      </div>

      <div
        key={handNumber}
        className="flex flex-col items-center gap-3 rounded-2xl bg-felt px-4 py-5 text-white"
      >
        <span>Dealer shows</span>
        <CardRow cards={[upCard]} />
        <CardRow cards={cards} />
        <span>
          You have{" "}
          {isPair(cards)
            ? `a pair (${describeTotal(cards)})`
            : describeTotal(cards)}
        </span>
      </div>

      <div className="flex justify-between text-sm text-muted tabular-nums">
        <span>Streak: {streak}</span>
        <span>Best: {bestStreak}</span>
      </div>

      {answer ? (
        <>
          <div aria-live="polite">
            <Feedback move={answer} />
          </div>
          <button
            type="button"
            autoFocus
            onClick={() => nextHand(kind)}
            className="min-h-13 rounded-lg bg-brand text-lg font-semibold text-on-brand"
          >
            Next hand
          </button>
        </>
      ) : (
        <ActionButtons legal={legal} onAction={handleAnswer} />
      )}
    </div>
  );
}
