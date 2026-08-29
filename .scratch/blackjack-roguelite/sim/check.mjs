// Correctness check: reproduce the analytic gambler's-ruin baseline before
// trusting any finding. Ticket 04 insists on this ordering.
import { mulberry32, createShoe, playRound } from "./engine.mjs";
import { BASE_RULES, LADDER, START_BANKROLL, simulate } from "./run.mjs";

const FAIR = 0.005239; // rebate per dollar staked that cancels the base edge

function measureEdge(nHands, rebate) {
  const rng = mulberry32(999);
  const shoe = createShoe(6, rng, 0.75);
  let staked = 0, returned = 0;
  for (let i = 0; i < nHands; i++) {
    const r = playRound(shoe, 100, 1e9, BASE_RULES, { rebate });
    staked += r.staked; returned += r.returned;
  }
  return (returned - staked) / staked;
}

console.log("=== 1. Driftless control ===");
console.log(`  base edge, 8M hands          : ${(measureEdge(8e6, 0)*100).toFixed(4)}% of staked`);
console.log(`  with rebate ${FAIR}          : ${(measureEdge(8e6, FAIR)*100).toFixed(4)}% of staked  <- ~0, driftless`);

// Analytic expectations from ticket 02.
let entry = START_BANKROLL;
const analytic = [];
for (const T of LADDER) {
  const target = entry + T.gapUnits * T.minBet;
  analytic.push({ i: T.i, name: T.name, entry, target, ratio: entry / target });
  entry = target;
}
console.log("\n  analytic per-table survival (entry / target), no drift, no bonuses:");
console.log("  " + analytic.map(a => `T${a.i} ${a.ratio.toFixed(3)}`).join("  "));
console.log(`  analytic run win rate = start / final target = ${START_BANKROLL}/${analytic[7].target} = ${(START_BANKROLL/analytic[7].target*100).toFixed(2)}%`);

const N = Number(process.argv[2] ?? 200000);

function report(label, res) {
  const surv = [];
  for (let i = 1; i <= 8; i++) surv.push(res.reached[i] ? res.clearedAfter[i] / res.reached[i] : 0);
  console.log(`\n  ${label}`);
  console.log(`    per-table survival: ` + surv.map((s, i) => `T${i+1} ${s.toFixed(3)}`).join("  "));
  console.log(`    run win rate: ${(res.winRate*100).toFixed(2)}%   (stalled ${res.stalled})`);
}

console.log(`\n=== 2. Ladder under the driftless control (${N.toLocaleString()} runs, no charms, no bonuses) ===`);
for (const betUnits of [1, 2, 5]) {
  report(`bet ${betUnits}u`, simulate(N, { betUnits, bonuses: false, policy: "none", rebate: FAIR }, `fair${betUnits}`));
}

console.log(`\n=== 3. Same ladder, real house edge (no charms, no bonuses) ===`);
for (const betUnits of [1, 2, 5]) {
  report(`bet ${betUnits}u`, simulate(N, { betUnits, bonuses: false, policy: "none" }, `real${betUnits}`));
}
