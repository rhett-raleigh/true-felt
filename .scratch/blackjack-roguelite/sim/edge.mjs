// House edge of the base ruleset, and of each charm on top of it.
import { mulberry32, createShoe, playRound } from "./engine.mjs";
import { BASE_RULES, CHARMS } from "./run.mjs";

const NO_CHARMS = { luckyPenny:0, horseshoe:0, tipJar:0, cushion:0, doubleAgent:0, aceInHole:0 };

function edge(nHands, rules, flags, seed = 12345) {
  const rng = mulberry32(seed);
  const shoe = createShoe(rules.decks, rng, rules.penetration);
  const bet = 100;
  let staked = 0, returned = 0, hands = 0, doubles = 0, splits = 0;
  while (hands < nHands) {
    const r = playRound(shoe, bet, 1e9, rules, flags);
    staked += r.staked; returned += r.returned;
    doubles += r.doubles; splits += r.splits;
    hands++;
  }
  return {
    perInitialBet: (returned - staked) / (hands * bet),
    perStaked: (returned - staked) / staked,
    doubleRate: doubles / hands, splitRate: splits / hands,
  };
}

const N = 4_000_000;
console.log(`Base ruleset (6D, S17, no DAS, split-to-2, no surrender, BJ 3:2), ${(N/1e6)}M hands`);
const base = edge(N, BASE_RULES, NO_CHARMS);
console.log(`  edge per initial bet : ${(base.perInitialBet*100).toFixed(4)}%`);
console.log(`  edge per dollar staked: ${(base.perStaked*100).toFixed(4)}%`);
console.log(`  double rate ${(base.doubleRate*100).toFixed(2)}%  split rate ${(base.splitRate*100).toFixed(2)}%`);

console.log(`\nVariants (per initial bet):`);
const variants = [
  ["+ DAS",                 { ...BASE_RULES, das: true }],
  ["+ DAS + split-to-4",    { ...BASE_RULES, das: true, maxHands: 4 }],
  ["+ late surrender",      { ...BASE_RULES, surrender: true }],
  ["+ DAS + LS + split4",   { ...BASE_RULES, das: true, maxHands: 4, surrender: true }],
];
for (const [label, r] of variants) {
  const e = edge(N/2, r, NO_CHARMS);
  console.log(`  ${label.padEnd(24)} ${(e.perInitialBet*100).toFixed(4)}%`);
}

console.log(`\nPer-charm EV lift (per initial bet, vs base):`);
const charmVariants = [
  ["Lucky Penny",     BASE_RULES, { ...NO_CHARMS, luckyPenny: 1 }],
  ["Worn Horseshoe",  BASE_RULES, { ...NO_CHARMS, horseshoe: 1 }],
  ["Tip Jar",         BASE_RULES, { ...NO_CHARMS, tipJar: 1 }],
  ["Cushion",         BASE_RULES, { ...NO_CHARMS, cushion: 1 }],
  ["Double Agent",    BASE_RULES, { ...NO_CHARMS, doubleAgent: 1 }],
  ["Ace in the Hole", BASE_RULES, { ...NO_CHARMS, aceInHole: 1 }],
  ["Golden Ace",      { ...BASE_RULES, bjPayout: 2.0 }, NO_CHARMS],
  ["Golden Ace + AitH",{ ...BASE_RULES, bjPayout: 2.0 }, { ...NO_CHARMS, aceInHole: 1 }],
  ["Split Decision",  { ...BASE_RULES, das: true, maxHands: 4 }, NO_CHARMS],
  ["White Flag",      { ...BASE_RULES, surrender: true, surrenderReturn: 0.75 }, NO_CHARMS],
];
for (const [label, r, f] of charmVariants) {
  const e = edge(N, r, f);
  const lift = (e.perInitialBet - base.perInitialBet) * 100;
  console.log(`  ${label.padEnd(20)} edge ${(e.perInitialBet*100).toFixed(3).padStart(8)}%   lift ${lift >= 0 ? "+" : ""}${lift.toFixed(3)}%`);
}
