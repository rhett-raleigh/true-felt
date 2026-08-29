import { simulate, LADDER, START_BANKROLL } from "./run.mjs";
const N = Number(process.argv[2] ?? 40000);
const mk = (gaps, mins) => gaps.map((g,i)=>({ i:i+1, name:LADDER[i].name, minBet:mins[i], gapUnits:g, bonusUnits: i===7?0:5, shop: i<7 }));
const G = LADDER.map(t=>t.gapUnits), M = LADDER.map(t=>t.minBet);
function line(label, res, ladder, start=200) {
  const t4 = res.reached[5]/res.n;
  let e=start; for (const T of ladder) e += T.gapUnits*T.minBet;
  const s=[]; for(let i=1;i<=8;i++) s.push(res.reached[i]?(res.clearedAfter[i]/res.reached[i]):0);
  console.log(`${label.padEnd(30)} T1死 ${((res.deaths[1]/res.n)*100).toFixed(1).padStart(5)}%  T4clr ${(t4*100).toFixed(1).padStart(5)}%  WIN ${(res.winRate*100).toFixed(1).padStart(5)}%  hands ${res.avgHands.toFixed(0).padStart(4)}  tgt $${String(e).padStart(6)}  surv ${s.map(v=>v.toFixed(2)).join("/")}`);
}
const SHOP={policy:"greedy",maxBuys:1,reserveUnits:10};
console.log(`N=${N.toLocaleString()}  2u bets.  Does raising the DEATH FLOOR (table minimum) make the back half bite?\n`);

console.log("--- late minimums raised (gaps in $ held ~constant by shrinking gapUnits) ---");
// keep the same dollar gap while raising minBet, so only the floor changes
const dollarGaps = G.map((g,i)=>g*M[i]);
for (const mult of [1,2,3,4,6]) {
  const mins = M.map((m,i)=> i>=4 ? m*mult : m);
  const gaps = dollarGaps.map((d,i)=> Math.max(1, Math.round(d/mins[i])));
  const L = mk(gaps, mins);
  line(`  T5-T8 minBet x${mult}`, simulate(N,{betUnits:2,...SHOP,ladder:L},`fl${mult}`), L);
}
console.log("\n--- ALL minimums raised (same dollar gaps) ---");
for (const mult of [1,2,3,4]) {
  const mins = M.map(m=>m*mult);
  const gaps = dollarGaps.map((d,i)=> Math.max(1, Math.round(d/mins[i])));
  const L = mk(gaps, mins);
  line(`  all minBet x${mult}`, simulate(N,{betUnits:2,...SHOP,ladder:L},`al${mult}`), L);
}
console.log("\n--- combined candidates: gentle T1 + steep late floor ---");
const CANDS = {
  "D1 T1gap7 + late min x3": { gaps:[7,8,9,9,3,3,3,3], mins:[5,10,15,25,120,200,340,600] },
  "D2 T1gap7 + late min x4": { gaps:[7,8,9,9,2,3,2,2], mins:[5,10,15,25,160,200,500,800] },
  "D3 all-min x2, T1gap 7":  { gaps:[7,4,5,5,5,5,5,5], mins:[10,20,30,50,80,120,200,360] },
};
for (const [name,{gaps,mins}] of Object.entries(CANDS)) {
  const L = mk(gaps,mins);
  line(`  ${name}`, simulate(N,{betUnits:2,...SHOP,ladder:L},`cd${name}`), L);
}
console.log("\n--- sanity: is WIN always ~0.75 x T4clr? (collect across every config seen) ---");
for (const [lbl,cfg,L] of [
  ["authored",{betUnits:2,...SHOP},LADDER],
  ["reserve1u",{betUnits:2,policy:"greedy"},LADDER],
  ["never-shop",{betUnits:2,policy:"none"},LADDER],
  ["start$400",{betUnits:2,...SHOP,start:400},LADDER],
  ["cushion-start",{betUnits:2,...SHOP,startCharms:["cushion"]},LADDER],
]) {
  const r = simulate(N,cfg,`rt${lbl}`);
  const t4 = r.reached[5]/r.n;
  console.log(`  ${lbl.padEnd(16)} T4clr ${(t4*100).toFixed(1).padStart(5)}%  WIN ${(r.winRate*100).toFixed(1).padStart(5)}%  ratio ${(r.winRate/t4).toFixed(3)}`);
}
