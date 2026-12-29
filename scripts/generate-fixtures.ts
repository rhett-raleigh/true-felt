// Records what the web engine does so the iOS tests can check they match.
import { writeFileSync } from "node:fs";
import {
  applyAction,
  createShoe,
  legalActions,
  startRound,
} from "../app/lib/gameEngine.ts";
import { DEALER_COLUMNS, getRecommendation } from "../app/lib/strategy.ts";
import type { Card, GameAction, Rank } from "../app/types/game.ts";

// Seeded so regenerating without a rules change produces no diff
let seed = 21;
Math.random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const spade = (rank: string): Card => ({ rank: rank as Rank, suit: "spades" });
const write = (name: string, items: unknown[]): void =>
  writeFileSync(
    new URL(`../shared/fixtures/${name}.json`, import.meta.url),
    `[\n${items.map((item) => JSON.stringify(item)).join(",\n")}\n]\n`
  );

const LEGAL_SETS: GameAction[][] = [
  ["hit", "stand"],
  ["hit", "stand", "double"],
  ["hit", "stand", "double", "split"],
  ["hit", "stand", "double", "split", "surrender"],
];
const recommendations = [];
for (const [i, a] of DEALER_COLUMNS.entries()) {
  for (const b of DEALER_COLUMNS.slice(i)) {
    for (const up of DEALER_COLUMNS) {
      for (const legal of LEGAL_SETS) {
        recommendations.push({
          hand: `${a} ${b}`,
          up,
          legal: legal.join(" "),
          ...getRecommendation([spade(a), spade(b)], spade(up), legal),
        });
      }
    }
  }
}

const rounds = [];
for (let i = 0; i < 500; i++) {
  const shoe = createShoe();
  let round = startRound(50, shoe);
  const actions: GameAction[] = [];
  while (round.phase === "player-turn") {
    const legal = legalActions(round);
    // Split whenever possible: it's rare and has the most edge cases
    const action = legal.includes("split")
      ? "split"
      : legal[Math.floor(Math.random() * legal.length)];
    actions.push(action);
    round = applyAction(round, action);
  }
  rounds.push({
    shoe: shoe.slice(0, round.shoeIndex).map((c) => c.rank).join(" "),
    bet: 50,
    actions: actions.join(" "),
    outcomes: round.hands.map((hand) => hand.outcome).join(" "),
    net: round.net,
  });
}

write("recommendations", recommendations);
write("rounds", rounds);
console.log(`${recommendations.length} recommendations, ${rounds.length} rounds`);
