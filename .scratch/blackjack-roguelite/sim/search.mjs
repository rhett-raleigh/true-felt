import { simulate, LADDER } from "./run.mjs";
const N = Number(process.argv[2] ?? 30000);
const mk = (gaps, mins) => gaps.map((g,i)=>({ i:i+1, name:LADDER[i].name, minBet:mins[i], gapUnits:g, bonusUnits: i===7?0:5, shop: i<7 }));
const SHOP={policy:"greedy",maxBuys:1,reserveUnits:10};
const hit = (d,t4,w)=> d<=20 && t4>=60 && w>=20 && w<=30;
function ev(label, cfg, L, start=200) {
  const r = simulate(N,{betUnits:2,...SHOP,...cfg,ladder:L},label);
  const d=(r.deaths[1]/r.n)*100, t4=(r.reached[5]/r.n)*100, w=r.winRate*100;
  let e=start; for(const T of L) e+=T.gapUnits*T.minBet;
  const s=[];for(let i=1;i<=8;i++)s.push(r.reached[i]?(r.clearedAfter[i]/r.reached[i]):0);
  console.log(`${hit(d,t4,w)?"  ** ":"     "}${label.padEnd(34)} T1死 ${d.toFixed(1).padStart(5)}%  T4clr ${t4.toFixed(1).padStart(5)}%  WIN ${w.toFixed(1).padStart(5)}%  hands ${r.avgHands.toFixed(0).padStart(4)}  tgt $${String(e).padStart(6)}  ${s.map(v=>v.toFixed(2)).join("/")}`);
  return {d,t4,w,hands:r.avgHands};
}
const M=LADDER.map(t=>t.minBet), G=LADDER.map(t=>t.gapUnits);
const dollarGaps = G.map((g,i)=>g*M[i]);
const lateFloor = (mult) => {
  const mins = M.map((m,i)=> i>=4 ? m*mult : m);
  const gaps = dollarGaps.map((d,i)=> Math.max(1,Math.round(d/mins[i])));
  return mk(gaps,mins);
};
console.log(`N=${N.toLocaleString()}  2u bets, 1 buy/shop, reserve 10u.  ** = hits all three intent numbers\n`);
console.log("--- starting charm + late death floor ---");
for (const c of ["cushion","luckyPenny"]) for (const m of [1,2,3,4,6,8])
  ev(`${c} start, late min x${m}`, {startCharms:[c]}, lateFloor(m));

console.log("\n--- gentler front gaps + late death floor (no starting charm) ---");
for (const front of [[6,6,7,7],[5,5,6,6],[4,5,5,6]]) {
  for (const m of [1,3,4,6]) {
    const mins = M.map((x,i)=> i>=4 ? x*m : x);
    const gaps = [...front, ...dollarGaps.slice(4).map((d,i)=>Math.max(1,Math.round(d/mins[i+4])))];
    ev(`front ${front.join(",")} late x${m}`, {}, mk(gaps,mins));
  }
}
console.log("\n--- start bankroll + late death floor ---");
for (const st of [300,400,500]) for (const m of [1,3,4,6])
  ev(`start $${st}, late min x${m}`, {start:st}, lateFloor(m), st);
