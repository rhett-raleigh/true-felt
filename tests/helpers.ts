import type { Card, Rank } from "../app/types/game.ts";

export function cards(text: string): Card[] {
  return text
    .split(" ")
    .filter(Boolean)
    .map((rank) => ({ rank: rank as Rank, suit: "spades" }));
}
