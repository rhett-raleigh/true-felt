import { simulate, LADDER } from "./run.mjs";

const N = Number(process.argv[2] ?? 50000);
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length-1, Math.floor(p * s.length))]; };

function line(label, res) {
  const surv = [];
  for (let i = 1; i <= 8; i++) surv.push(res.reached[i] ? res.clearedAfter[i] / res.reached[i] : 0);
  const t4 = res.reached[5] / res.n;           // fraction that CLEARED table 4
  console.log(`${label.padEnd(30)} T1死 ${((res.deaths[1]/res.n)*100).toFixed(1).padStart(5)}%  clearT4 ${(t4*100).toFixed(1).padStart(5)}%  win ${(res.winRate*100).toFixed(2).padStart(6)}%  hands ${res.avgHands.toFixed(0).padStart(5)}  charms ${res.avgCharms.toFixed(2)}`);
  return { surv, t4 };
}

console.log(`N = ${N.toLocaleString()} runs per config\n`);
console.log("INTENT (ticket 02): clear T4 >=60%, win run 20-30%, T1 death <=20%\n");

console.log("--- A. Bet size sensitivity, DEGENERATE LINE (never shop, bank every bonus) ---");
const degen = {};
for (const b of [1,2,3,4,5]) degen[b] = simulate(N, { betUnits: b, bonuses: true, policy: "none" }, `dg${b}`);
for (const b of [1,2,3,4,5]) line(`  ${b}u never-shop`, degen[b]);

console.log("\n--- B. Bet size sensitivity, GREEDY BUYING ---");
const greedy = {};
for (const b of [1,2,3,4,5]) greedy[b] = simulate(N, { betUnits: b, bonuses: true, policy: "greedy" }, `gr${b}`);
for (const b of [1,2,3,4,5]) line(`  ${b}u greedy`, greedy[b]);

console.log("\n--- C. Cheapest-first buying (maximise charm count) ---");
const cheap = {};
for (const b of [1,2,3]) cheap[b] = simulate(N, { betUnits: b, bonuses: true, policy: "cheap" }, `ch${b}`);
for (const b of [1,2,3]) line(`  ${b}u cheapest-first`, cheap[b]);

console.log("\n--- D. No bonuses at all (isolates what the 5u completion bonus is worth) ---");
for (const b of [2]) {
  line(`  ${b}u no-bonus no-shop`, simulate(N, { betUnits: b, bonuses: false, policy: "none" }, `nb${b}`));
  line(`  ${b}u no-bonus greedy`, simulate(N, { betUnits: b, bonuses: false, policy: "greedy" }, `nbg${b}`));
}

console.log("\n--- E. Per-table survival (2u bets) ---");
const rows = [["never-shop", degen[2]], ["greedy", greedy[2]], ["cheapest", cheap[2]]];
console.log("  config".padEnd(14) + LADDER.map(t => `T${t.i}`.padStart(7)).join(""));
for (const [label, res] of rows) {
  const s = [];
  for (let i = 1; i <= 8; i++) s.push(res.reached[i] ? (res.clearedAfter[i]/res.reached[i]) : 0);
  console.log("  " + label.padEnd(12) + s.map(v => v.toFixed(3).padStart(7)).join(""));
}
console.log("  " + "analytic".padEnd(12) + [0.800,0.758,0.710,0.674,0.657,0.636,0.623,0.596].map(v=>v.toFixed(3).padStart(7)).join(""));

console.log("\n--- F. Where deaths cluster (2u bets, % of ALL runs) ---");
console.log("  config".padEnd(14) + LADDER.map(t => `T${t.i}`.padStart(7)).join("") + "    win");
for (const [label, res] of rows) {
  console.log("  " + label.padEnd(12) + res.deaths.slice(1).map(d => ((d/res.n)*100).toFixed(1).padStart(7)).join("") + (res.winRate*100).toFixed(1).padStart(7));
}

console.log("\n--- G. Hands per table (greedy, 2u) — ticket 02 estimated 19/12/16/16/16/19/19/16, ~132 total ---");
console.log("  table".padEnd(14) + "  est   mean median   p90    p99");
LADDER.forEach((T, i) => {
  const a = greedy[2].handsAtTable[i];
  const est = [19,12,16,16,16,19,19,16][i];
  if (!a.length) return;
  const mean = a.reduce((x,y)=>x+y,0)/a.length;
  console.log(`  T${T.i} ${T.name}`.padEnd(20) + `${String(est).padStart(4)} ${mean.toFixed(0).padStart(5)} ${String(pct(a,0.5)).padStart(6)} ${String(pct(a,0.9)).padStart(6)} ${String(pct(a,0.99)).padStart(6)}`);
});
console.log(`  TOTAL (completed runs)   132 ${greedy[2].avgHands.toFixed(0).padStart(5)}   <- avg over ALL runs incl. deaths`);

console.log("\n--- H. Hands per table at 1u (the grind tail) ---");
const g1 = greedy[1];
LADDER.forEach((T, i) => {
  const a = g1.handsAtTable[i]; if (!a.length) return;
  const mean = a.reduce((x,y)=>x+y,0)/a.length;
  console.log(`  T${T.i} ${T.name}`.padEnd(20) + `mean ${mean.toFixed(0).padStart(5)}  median ${String(pct(a,0.5)).padStart(5)}  p90 ${String(pct(a,0.9)).padStart(5)}`);
});
console.log(`  avg hands per run (1u greedy): ${g1.avgHands.toFixed(0)}`);
