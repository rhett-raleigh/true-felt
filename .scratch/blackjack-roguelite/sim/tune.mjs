import { simulate } from "./run.mjs";
const N = Number(process.argv[2] ?? 40000);
function line(label, res) {
  const t4 = res.reached[5] / res.n;
  console.log(`${label.padEnd(34)} T1death ${((res.deaths[1]/res.n)*100).toFixed(1).padStart(5)}%  clearT4 ${(t4*100).toFixed(1).padStart(5)}%  WIN ${(res.winRate*100).toFixed(2).padStart(6)}%  hands ${res.avgHands.toFixed(0).padStart(4)}  charms ${res.avgCharms.toFixed(2)}  T2surv ${(res.clearedAfter[2]/res.reached[2]).toFixed(3)}`);
}
console.log(`N=${N.toLocaleString()}  INTENT: T1 death <=20%, clear T4 >=60%, win 20-30%\n`);
console.log("--- Shop reserve floor sweep (2u, greedy, unlimited buys) ---");
for (const r of [1,3,5,8,10,15,20,30]) line(`  reserve ${r}u`, simulate(N,{betUnits:2,policy:"greedy",reserveUnits:r},`rs${r}`));
console.log("\n--- Max buys per shop sweep (2u, greedy, reserve 1u) ---");
for (const m of [1,2,3]) line(`  max ${m} buy/shop`, simulate(N,{betUnits:2,policy:"greedy",maxBuys:m},`mb${m}`));
console.log("\n--- Max 1 buy/shop x reserve sweep (2u greedy) ---");
for (const r of [1,5,10,15,20]) line(`  1 buy, reserve ${r}u`, simulate(N,{betUnits:2,policy:"greedy",maxBuys:1,reserveUnits:r},`m1r${r}`));
console.log("\n--- Same at 1u and 3u bets (reserve 10u, 1 buy/shop) ---");
for (const b of [1,2,3,5]) line(`  ${b}u`, simulate(N,{betUnits:b,policy:"greedy",maxBuys:1,reserveUnits:10},`bb${b}`));
