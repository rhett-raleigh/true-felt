import { simulate, LADDER } from "./run.mjs";
const N = Number(process.argv[2] ?? 100000);
const mk=(gaps,mins)=>gaps.map((g,i)=>({i:i+1,name:LADDER[i].name,minBet:mins[i],gapUnits:g,bonusUnits:i===7?0:5,shop:i<7}));
const M=LADDER.map(t=>t.minBet),G=LADDER.map(t=>t.gapUnits),DG=G.map((g,i)=>g*M[i]);
const prog=(mults)=>{const mins=M.map((m,i)=>i>=4?m*mults[i-4]:m);return mk(DG.map((dg,i)=>Math.max(1,Math.round(dg/mins[i]))),mins);};
const SHOP={policy:"greedy",maxBuys:1,reserveUnits:10};
function row(label,cfg,L,start=200){
  const r=simulate(N,{betUnits:2,...SHOP,...cfg,ladder:L??LADDER},label);
  const d=(r.deaths[1]/r.n)*100,t4=(r.reached[5]/r.n)*100,w=r.winRate*100;
  let e=start;for(const T of (L??LADDER))e+=T.gapUnits*T.minBet;
  const s=[];for(let i=1;i<=8;i++)s.push(r.reached[i]?(r.clearedAfter[i]/r.reached[i]):0);
  console.log(`| ${label.padEnd(30)} | ${d.toFixed(1).padStart(5)}% | ${t4.toFixed(1).padStart(5)}% | ${w.toFixed(1).padStart(5)}% | ${r.avgHands.toFixed(0).padStart(4)} | $${String(e).padStart(6)} | ${s.map(v=>v.toFixed(2)).join(" ")} |`);
}
console.log(`N=${N.toLocaleString()} per row, 2u bets, 1 buy/shop, shop reserve 10u unless noted.\n`);
console.log(`| config                          | T1死  | T4clr | WIN   | hands| finalTgt| per-table survival T1..T8               |`);
console.log(`|---------------------------------|-------|-------|-------|------|---------|-----------------------------------------|`);
row("AUTHORED, reserve 1u, greedy",{reserveUnits:1,maxBuys:99});
row("AUTHORED, never shop",{policy:"none"});
row("AUTHORED + reserve10u,1buy",{});
row("A: start $500 + floor 6/8/10/12",{start:500},prog([6,8,10,12]),500);
row("B: Cushion start + 10/13/16/20",{startCharms:["cushion"]},prog([10,13,16,20]));
row("C: Cushion+front4556+6/8/10/12",{startCharms:["cushion"]},(()=>{const L=prog([6,8,10,12]);return mk([4,5,5,6,...L.slice(4).map(t=>t.gapUnits)],L.map(t=>t.minBet));})());
