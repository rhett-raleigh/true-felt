import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEALER_COLUMNS,
  getRecommendation,
  HARD_ROWS,
  PAIR_ROWS,
  SOFT_ROWS,
} from "../app/lib/strategy.ts";
import type { GameAction } from "../app/types/game.ts";
import { cards } from "./helpers.ts";

const ALL: GameAction[] = ["hit", "stand", "double", "split", "surrender"];
const HIT_STAND: GameAction[] = ["hit", "stand"];

function book(hand: string, up: string, legal: GameAction[] = ALL): string {
  return getRecommendation(cards(hand), cards(up)[0], legal).action;
}

test("every chart row covers every dealer card with a known move", () => {
  for (const row of [HARD_ROWS, SOFT_ROWS, PAIR_ROWS].flatMap(Object.values)) {
    assert.match(row, /^[HSDEPR]{10}$/);
  }
});

test("well-known plays", () => {
  assert.equal(book("10 6", "6"), "stand");
  assert.equal(book("10 6", "7"), "hit");
  assert.equal(book("10 6", "10"), "surrender");
  assert.equal(book("10 2", "3"), "hit");
  assert.equal(book("6 5", "10"), "double");
  assert.equal(book("A 6", "7"), "hit");
  assert.equal(book("A 7", "9"), "hit");
  assert.equal(book("8 8", "10"), "split");
  assert.equal(book("K Q", "6"), "stand");
  assert.equal(book("5 5", "6"), "double");
});

test("falls back to a legal move", () => {
  assert.equal(book("2 3 6", "6", HIT_STAND), "hit");
  assert.equal(book("A 3 4", "5", HIT_STAND), "stand");
  assert.equal(book("10 4 2", "10", HIT_STAND), "hit");
  assert.equal(book("A A", "6", HIT_STAND), "hit");
});

test("every situation has a legal move and a finished explanation", () => {
  const ranks = DEALER_COLUMNS;
  for (const a of ranks) {
    for (const b of ranks) {
      for (const up of ranks) {
        for (const legal of [ALL, HIT_STAND]) {
          const rec = getRecommendation(cards(`${a} ${b}`), cards(up)[0], legal);
          assert.ok(legal.includes(rec.action));
          assert.doesNotMatch(rec.reason, /[{}]|undefined/);
        }
      }
    }
  }
});
