import type { Card, GameAction, HandOutcome } from "@/app/types/game";
import { cardValue, evaluateHand, isPair } from "./gameEngine.ts";

export const ACTION_LABELS: Record<GameAction, string> = {
  hit: "Hit",
  stand: "Stand",
  double: "Double",
  split: "Split",
  surrender: "Surrender",
};

export const OUTCOME_LABELS: Record<HandOutcome, string> = {
  blackjack: "Blackjack",
  win: "Win",
  push: "Push",
  loss: "Loss",
  bust: "Bust",
  surrender: "Surrendered",
};

export function formatChips(amount: number): string {
  return amount.toLocaleString("en-US");
}

// "soft 17", "16", "21"
export function describeTotal(cards: Card[]): string {
  const { total, isSoft } = evaluateHand(cards);
  return isSoft && total < 21 ? `soft ${total}` : String(total);
}

export function describeUpCard(card: Card): string {
  return card.rank === "A" ? "Ace" : String(cardValue(card.rank));
}

// "soft 17 against 6", "a pair of 8s against Ace"
export function describeSituation(cards: Card[], upCard: Card): string {
  const hand = isPair(cards)
    ? `a pair of ${describeUpCard(cards[0])}s`
    : describeTotal(cards);
  return `${hand} against ${describeUpCard(upCard)}`;
}
