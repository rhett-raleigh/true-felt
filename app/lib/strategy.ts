import strategy from "../../shared/strategy.json" with { type: "json" };
import type { Card, GameAction, Recommendation } from "@/app/types/game";
import { cardValue, evaluateHand, isPair } from "./gameEngine.ts";

type Rows = Record<string, string>;
type Reasons = Record<string, Record<string, string>>;

export const HARD_ROWS: Rows = strategy.hard;
export const SOFT_ROWS: Rows = strategy.soft;
export const PAIR_ROWS: Rows = strategy.pairs;
export const DEALER_COLUMNS: string[] = strategy.dealer;
export const CODE_LABELS: Record<string, string> = strategy.codes;
const REASONS: Reasons = strategy.reasons;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function chartName(card: Card): string {
  return card.rank === "A" ? "A" : String(cardValue(card.rank));
}

function reasonKey(kind: "hard" | "soft" | "pair", row: string): string {
  if (kind === "hard" && +row >= 13 && +row <= 16) return "hard-stiff";
  if (kind === "soft" && +row >= 13 && +row <= 16) return "soft-low";
  if (kind === "pair" && (row === "2" || row === "3")) return "pair-low";
  return `${kind}-${row}`;
}

// Best move by the book, limited to the moves that are legal right now
export function getRecommendation(
  cards: Card[],
  dealerUpCard: Card,
  legal: GameAction[]
): Recommendation {
  const { total, isSoft } = evaluateHand(cards);
  const column = cardValue(dealerUpCard.rank) - 2;

  let kind: "hard" | "soft" | "pair";
  let row: string;
  let rows: Rows;
  if (isPair(cards) && legal.includes("split")) {
    [kind, row, rows] = ["pair", chartName(cards[0]), PAIR_ROWS];
  } else if (isSoft) {
    [kind, row, rows] = ["soft", String(clamp(total, 12, 19)), SOFT_ROWS];
  } else {
    [kind, row, rows] = ["hard", String(clamp(total, 8, 17)), HARD_ROWS];
  }

  const code = rows[row][column];
  const explain = (key: string, reasonCode: string): string => {
    const upCard = chartName(dealerUpCard);
    const name =
      upCard === "A" ? "an Ace" : upCard === "8" ? "an 8" : `a ${upCard}`;
    return REASONS[key][reasonCode]
      .replaceAll("{total}", String(total))
      .replaceAll("weak {dealer}", `weak ${upCard}`)
      .replaceAll("strong {dealer}", `strong ${upCard === "A" ? "Ace" : upCard}`)
      .replaceAll("{dealer}", name)
      .replaceAll("{Dealer}", name[0].toUpperCase() + name.slice(1));
  };
  const reason = (): string => explain(reasonKey(kind, row), code);

  switch (code) {
    case "P":
      return { action: "split", reason: reason() };
    case "S":
      return { action: "stand", reason: reason() };
    case "D":
      return legal.includes("double")
        ? { action: "double", reason: reason() }
        : { action: "hit", reason: explain("no-double-hit", "*") };
    case "E":
      return legal.includes("double")
        ? { action: "double", reason: reason() }
        : { action: "stand", reason: explain("no-double-stand", "*") };
    case "R":
      return legal.includes("surrender")
        ? { action: "surrender", reason: reason() }
        : { action: "hit", reason: explain("no-surrender", "*") };
    default:
      return { action: "hit", reason: reason() };
  }
}
