import { simulate, LADDER, START_BANKROLL } from "./run.mjs";
const N = Number(process.argv[2] ?? 40000);

const mk = (gaps, mins, bonus = 5) => gaps.map((g, i) => ({
  i: i + 1, name: LADDER[i].name, minBet: mins[i], gapUnits: g,
  bonusUnits: i === 7 ? 0 : bonus, shop: i < 7,
}));
const MINS = LADDER.map(t => t.minBet);
const BASE_GAPS = LADDER.map(t => t.gapUnits);

function line(label, res, ladder, start) {
  const t4 = res.reached[5] / res.n;
  let e = start, fin = 0;
  for (const T of ladder) { e = e + T.gapUnits * T.minBet; fin = e; }
  console.log(`${label.padEnd(30)} T1死 ${((res.deaths[1]/res.n)*100).toFixed(1).padStart(5)}%  T4clr ${(t4*100).toFixed(1).padStart(5)}%  WIN ${(res.winRate*100).toFixed(1).padStart(5)}%  hands ${res.avgHands.toFixed(0).padStart(4)}  finalTgt $${fin}`);
}
const SHOP = { policy: "greedy", maxBuys: 1, reserveUnits: 10 };
console.log(`N=${N.toLocaleString()}  2u bets, 1 buy/shop, reserve 10u.  INTENT: T1死<=20%, T4clr>=60%, WIN 20-30%\n`);

console.log("--- baseline (ticket 02 ladder) ---");
line("  as authored", simulate(N,{betUnits:2,...SHOP},"b0"), LADDER, START_BANKROLL);

console.log("\n--- fixing T1 death: start bankroll ---");
for (const st of [200,250,300,400]) {
  line(`  start $${st}`, simulate(N,{betUnits:2,...SHOP,start:st},`st${st}`), LADDER, st);
}
console.log("\n--- fixing T1 death: T1 gap (start $200) ---");
for (const g of [10,8,7,6,5]) {
  const L = mk([g,...BASE_GAPS.slice(1)], MINS);
  line(`  T1 gap ${g}u`, simulate(N,{betUnits:2,...SHOP,ladder:L},`g1${g}`), L, 200);
}
console.log("\n--- fixing T1 death: a starting charm (ticket 02 parked this) ---");
for (const c of [["cushion"],["luckyPenny"],["horseshoe"]]) {
  line(`  start with ${c[0]}`, simulate(N,{betUnits:2,...SHOP,startCharms:c},`sc${c[0]}`), LADDER, 200);
}

console.log("\n--- can the BACK half be made to bite? widen late gaps ---");
for (const mult of [1,1.5,2,3,4]) {
  const g = BASE_GAPS.map((x,i)=> i>=4 ? Math.round(x*mult) : x);
  const L = mk(g, MINS);
  line(`  T5-T8 gaps x${mult}`, simulate(N,{betUnits:2,...SHOP,ladder:L},`lg${mult}`), L, 200);
}

console.log("\n--- front-loaded-easy / back-loaded-hard candidate ladders ---");
const CANDS = {
  "C1 gentle front, x2 back":  [6,6,7,7,18,20,20,18],
  "C2 gentle front, x3 back":  [6,6,7,7,27,30,30,27],
  "C3 very gentle front x3":   [5,5,6,6,27,30,30,27],
  "C4 flat-ish x2.5 back":     [7,7,8,8,22,25,25,22],
};
for (const [name,g] of Object.entries(CANDS)) {
  const L = mk(g, MINS);
  line(`  ${name}`, simulate(N,{betUnits:2,...SHOP,ladder:L},`c${name}`), L, 200);
}
