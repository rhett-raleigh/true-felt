import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyAction,
  createShoe,
  evaluateHand,
  legalActions,
  startRound,
} from "../app/lib/gameEngine.ts";
import type { GameAction, Round } from "../app/types/game.ts";
import { cards } from "./helpers.ts";

// Shoe order: player, dealer up card, player, dealer hole card, then draws
function play(shoe: string, ...actions: GameAction[]): Round {
  return actions.reduce(applyAction, startRound(100, cards(shoe)));
}

function outcomes(round: Round): (string | null)[] {
  return round.hands.map((hand) => hand.outcome);
}

test("shoe has six full decks", () => {
  const shoe = createShoe();
  assert.equal(shoe.length, 312);
  assert.equal(shoe.filter((c) => c.rank === "A").length, 24);
});

test("aces count as 11 until that would bust", () => {
  assert.deepEqual(evaluateHand(cards("A 6")), { total: 17, isSoft: true, isBust: false });
  assert.deepEqual(evaluateHand(cards("A 6 10")), { total: 17, isSoft: false, isBust: false });
  assert.deepEqual(evaluateHand(cards("A A 9")), { total: 21, isSoft: true, isBust: false });
  assert.deepEqual(evaluateHand(cards("10 6 K")), { total: 26, isSoft: false, isBust: true });
});

test("win, loss and push pay even money", () => {
  assert.equal(play("10 9 10 9", "stand").net, 100);
  assert.equal(play("10 10 8 9", "stand").net, -100);
  assert.equal(play("10 10 9 9", "stand").net, 0);
});

test("blackjack pays 3:2, pushes against a dealer blackjack, and beats a drawn 21", () => {
  assert.equal(play("A 9 K 9").net, 150);
  assert.equal(play("A A K K").net, 0);
  assert.equal(play("7 A 7 K 7").net, -100);
});

test("a bust loses at once and the dealer doesn't draw", () => {
  const round = play("10 6 6 10 K", "hit");
  assert.deepEqual(outcomes(round), ["bust"]);
  assert.equal(round.net, -100);
  assert.equal(round.dealer.length, 2);
});

test("dealer hits 16 and stands on soft 17", () => {
  assert.equal(play("10 10 10 6 5", "stand").dealer.length, 3);
  assert.equal(play("10 6 10 A 5", "stand").dealer.length, 2);
});

test("double takes one card and doubles the stake", () => {
  const round = play("6 6 5 10 10 10", "double");
  assert.equal(round.phase, "settled");
  assert.equal(round.net, 200);
});

test("surrender loses half", () => {
  const round = play("10 10 6 7", "surrender");
  assert.equal(round.net, -50);
  assert.deepEqual(outcomes(round), ["surrender"]);
});

test("split hands settle separately", () => {
  // 8,8 vs 10+8: first hand 8+10 pushes, second hand 8+3 doubles to 21 and wins
  const round = play("8 10 8 8 K 3 10", "split", "stand", "double");
  assert.deepEqual(outcomes(round), ["push", "win"]);
  assert.equal(round.net, 200);
});

test("split aces get one card each, and 21 there is not a blackjack", () => {
  const round = play("A 9 A 9 K 5", "split");
  assert.equal(round.phase, "settled");
  assert.deepEqual(outcomes(round), ["win", "loss"]);
  assert.equal(round.net, 0);
});

test("splitting stops at four hands", () => {
  const round = play("8 6 8 10 8 8 8 8 8 8", "split", "split", "split");
  assert.equal(round.hands.length, 4);
  assert.ok(!legalActions(round).includes("split"));
});

test("legal moves depend on the hand and the chips left", () => {
  const pair = play("8 6 8 10 2 3");
  assert.deepEqual(legalActions(pair), ["hit", "stand", "double", "split", "surrender"]);
  assert.deepEqual(legalActions(pair, 99), ["hit", "stand", "surrender"]);
  const afterHit = play("4 6 5 10 2 3", "hit");
  assert.deepEqual(legalActions(afterHit), ["hit", "stand"]);
  const afterSplit = play("8 6 8 10 2 3", "split");
  assert.ok(!legalActions(afterSplit).includes("surrender"));
});
