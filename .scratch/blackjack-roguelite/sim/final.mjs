import { simulate, LADDER } from "./run.mjs";
const N = Number(process.argv[2] ?? 40000);
const mk=(gaps,mins)=>gaps.map((g,i)=>({i:i+1,name:LADDER[i].name,minBet:mins[i],gapUnits:g,bonusUnits:i===7?0:5,shop:i<7}));
const SHOP={policy:"greedy",maxBuys:1,reserveUnits:10};
const M=LADDER.map(t=>t.minBet), G=LADDER.map(t=>t.gapUnits);
const DG=G.map((g,i)=>g*M[i]);
const hit=(d,t4,w)=> d<=20 && t4>=60 && w>=20 && w<=30;
function ev(label,cfg,L,start=200){
  const r=simulate(N,{betUnits:2,...SHOP,...cfg,ladder:L},label);
  const d=(r.deaths[1]/r.n)*100,t4=(r.reached[5]/r.n)*100,w=r.winRate*100;
  let e=start;for(const T of L)e+=T.gapUnits*T.minBet;
  const s=[];for(let i=1;i<=8;i++)s.push(r.reached[i]?(r.clearedAfter[i]/r.reached[i]):0);
  console.log(`${hit(d,t4,w)?" **":"   "} ${label.padEnd(30)} T1死 ${d.toFixed(1).padStart(5)}%  T4clr ${t4.toFixed(1).padStart(5)}%  WIN ${w.toFixed(1).padStart(5)}%  hands ${r.avgHands.toFixed(0).padStart(4)}  tgt $${String(e).padStart(6)}  ${s.map(v=>v.toFixed(2)).join("/")}`);
  return {d,t4,w};
}
// progressive late floor: multipliers for T5..T8
const prog=(mults)=>{
  const mins=M.map((m,i)=> i>=4 ? m*mults[i-4] : m);
  const gaps=DG.map((dg,i)=>Math.max(1,Math.round(dg/mins[i])));
  return mk(gaps,mins);
};
console.log(`N=${N.toLocaleString()}  progressive late death floor.  ** = hits T1死<=20%, T4clr>=60%, WIN 20-30%\n`);
const RAMPS={
  "x3,4,5,6":[3,4,5,6], "x4,6,8,10":[4,6,8,10], "x6,8,10,12":[6,8,10,12],
  "x8,10,12,15":[8,10,12,15], "x10,13,16,20":[10,13,16,20], "x12,16,20,25":[12,16,20,25],
};
console.log("--- start $500 ---");
for (const [n,m] of Object.entries(RAMPS)) ev(`start$500 ${n}`,{start:500},prog(m),500);
console.log("\n--- Cushion starting charm, start $200 ---");
for (const [n,m] of Object.entries(RAMPS)) ev(`cushion ${n}`,{startCharms:["cushion"]},prog(m));
console.log("\n--- Cushion start + gentler front (4,5,5,6) ---");
for (const [n,m] of Object.entries(RAMPS)) {
  const L=prog(m); const L2=mk([4,5,5,6,...L.slice(4).map(t=>t.gapUnits)],L.map(t=>t.minBet));
  ev(`cushion front4556 ${n}`,{startCharms:["cushion"]},L2);
}
