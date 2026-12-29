import type { Card, Rank, Suit } from "@/app/types/game";
import { cardValue } from "./gameEngine.ts";

export type PracticeKind = "all" | "hard" | "soft" | "pairs";

export interface PracticeHand {
  cards: Card[];
  upCard: Card;
}

const SUITS: Suit[] = ["hearts", "diamonds", "clubs", "spades"];
const NUMBER_RANKS: Rank[] = ["2", "3", "4", "5", "6", "7", "8", "9"];
const TEN_RANKS: Rank[] = ["10", "J", "Q", "K"];

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

// Each card value is equally likely, so 10s don't crowd out other situations
function pickRank(includeAce: boolean): Rank {
  const value = pick([...NUMBER_RANKS, "ten", ...(includeAce ? ["A"] : [])]);
  return value === "ten" ? pick(TEN_RANKS) : (value as Rank);
}

function pickRanks(kind: PracticeKind): [Rank, Rank] {
  switch (kind) {
    case "all":
      return pickRanks(pick(["hard", "hard", "soft", "pairs"] as const));
    case "soft":
      return ["A", pick(NUMBER_RANKS)];
    case "pairs": {
      const rank = pickRank(true);
      return [rank, rank];
    }
    case "hard":
      // Totals of 8 to 17 are where there's something to decide
      for (;;) {
        const ranks: [Rank, Rank] = [pickRank(false), pickRank(false)];
        const [a, b] = ranks.map(cardValue);
        if (a !== b && a + b >= 8 && a + b <= 17) return ranks;
      }
  }
}

export function dealPracticeHand(kind: PracticeKind): PracticeHand {
  const suited = (rank: Rank): Card => ({ rank, suit: pick(SUITS) });
  return {
    cards: pickRanks(kind).map(suited),
    upCard: suited(pickRank(true)),
  };
}
