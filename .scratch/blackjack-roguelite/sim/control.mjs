import { mulberry32, createShoe, playRound } from "./engine.mjs";
import { BASE_RULES } from "./run.mjs";
const FAIR = 0.005239;

// Table 1 in isolation: start 200, ruin below 5, target 250, flat bet.
function t1(seed, betUnits, rebate) {
  const rng = mulberry32(seed);
  const shoe = createShoe(6, rng, 0.75);
  let b = 200, hands = 0;
  const minBet = 5, target = 250;
  while (b < target) {
    if (b < minBet) return { win: false, hands, end: b };
    const units = Math.min(betUnits, 5, Math.floor(b / minBet));
    const bet = units * minBet;
    b -= bet;
    const r = playRound(shoe, bet, b, BASE_RULES, { rebate });
    b -= r.staked - bet;
    b += r.returned;
    hands++;
    if (hands > 100000) return { win: null, hands, end: b };
  }
  return { win: true, hands, end: b };
}

for (const bu of [1,2,5]) {
  let w=0, n=20000, hs=0, ends=[];
  for (let k=0;k<n;k++){ const r=t1(k+7777, bu, FAIR); if(r.win)w++; hs+=r.hands; if(!r.win) ends.push(r.end); }
  const avgLoseEnd = ends.reduce((a,b)=>a+b,0)/(ends.length||1);
  console.log(`bet ${bu}u: T1 survival ${(w/n*100).toFixed(1)}%  avg hands ${(hs/n).toFixed(1)}  avg bankroll at death ${avgLoseEnd.toFixed(2)}  (analytic 79.6%)`);
}

// Pure coin-flip control: same ladder logic, symmetric fair +-1 bet.
function coin(seed, betUnits) {
  const rng = mulberry32(seed);
  let b = 200; const minBet=5, target=250;
  let hands=0;
  while (b < target) {
    if (b < minBet) return false;
    const bet = Math.min(betUnits,5,Math.floor(b/minBet))*minBet;
    b += rng() < 0.5 ? bet : -bet;
    hands++;
    if (hands>1e6) return null;
  }
  return true;
}
for (const bu of [1,2,5]) {
  let w=0,n=20000;
  for(let k=0;k<n;k++) if(coin(k+31,bu)) w++;
  console.log(`coin ${bu}u: T1 survival ${(w/n*100).toFixed(1)}%  (analytic 79.6%)`);
}
