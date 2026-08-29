// Throwaway survivability harness for the True Felt roguelite ladder.
// Ticket 04. Not production code: Phase 7 builds the real one.
// Zero deps, plain JS, seeded and deterministic.

// ---------------------------------------------------------------- rng

export function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ---------------------------------------------------------------- shoe
// Cards are plain values 1..10 (1 = Ace). Rank identity beyond value never
// matters: the book never splits 10-value pairs, so 10/J is moot.

export function createShoe(decks, rng, penetration) {
  const cards = new Int8Array(decks * 52);
  let k = 0;
  for (let d = 0; d < decks; d++) {
    for (let v = 1; v <= 9; v++) for (let i = 0; i < 4; i++) cards[k++] = v;
    for (let i = 0; i < 16; i++) cards[k++] = 10;
  }
  const shoe = { cards, idx: 0, limit: Math.floor(cards.length * penetration), rng };
  shuffle(shoe);
  return shoe;
}

function shuffle(shoe) {
  const { cards, rng } = shoe;
  for (let i = cards.length - 1; i > 0; i--) {
    const j = (rng() * (i + 1)) | 0;
    const t = cards[i];
    cards[i] = cards[j];
    cards[j] = t;
  }
  shoe.idx = 0;
}

// Reshuffle happens between hands only (a hand can never exhaust the tail).
export function maybeReshuffle(shoe) {
  if (shoe.idx >= shoe.limit) shuffle(shoe);
}

function draw(shoe) {
  return shoe.cards[shoe.idx++];
}

// ---------------------------------------------------------------- hands

export function total(vals) {
  let t = 0;
  let ace = false;
  for (let i = 0; i < vals.length; i++) {
    const v = vals[i];
    t += v;
    if (v === 1) ace = true;
  }
  if (ace && t + 10 <= 21) return { total: t + 10, soft: true };
  return { total: t, soft: false };
}

const isNatural = (vals) => vals.length === 2 && total(vals).total === 21;

// ---------------------------------------------- book basic strategy (S17)
// Returns "H" | "S" | "D" | "P" | "R". Illegal recommendations are downgraded
// in place (the spec's getOptimalAction wrapper), so the caller can always
// execute what comes back.

export function bookAction(vals, up, canDouble, canSplit, canSurrender, das) {
  const { total: t, soft } = total(vals);
  const n = vals.length;
  const two = n === 2;

  if (two && vals[0] === vals[1] && canSplit) {
    const p = vals[0];
    if (p === 1 || p === 8) return "P";
    if (p === 10) return "S";
    if (p === 9) return (up >= 2 && up <= 6) || up === 8 || up === 9 ? "P" : "S";
    if (p === 7) return up >= 2 && up <= 7 ? "P" : "H";
    if (p === 6) return up >= (das ? 2 : 3) && up <= 6 ? "P" : "H";
    if (p === 4) return das && (up === 5 || up === 6) ? "P" : "H";
    if (p === 3 || p === 2) return up >= (das ? 2 : 4) && up <= 7 ? "P" : "H";
    // p === 5 falls through and is played as a hard 10.
  }

  // Late surrender, first decision on an unsplit two-card hand only.
  if (canSurrender && two && !soft) {
    if (t === 16 && vals[0] !== 8 && (up === 9 || up === 10 || up === 1)) return "R";
    if (t === 15 && up === 10) return "R";
  }

  const dbl = canDouble && two;

  if (soft) {
    if (t >= 19) return "S";
    if (t === 18) {
      if (up >= 3 && up <= 6) return dbl ? "D" : "S";
      if (up === 2 || up === 7 || up === 8) return "S";
      return "H";
    }
    if (t === 17) return up >= 3 && up <= 6 && dbl ? "D" : "H";
    if (t === 16 || t === 15) return up >= 4 && up <= 6 && dbl ? "D" : "H";
    if (t === 14 || t === 13) return up >= 5 && up <= 6 && dbl ? "D" : "H";
    return "H";
  }

  if (t >= 17) return "S";
  if (t >= 13) return up >= 2 && up <= 6 ? "S" : "H";
  if (t === 12) return up >= 4 && up <= 6 ? "S" : "H";
  if (t === 11) return up !== 1 && dbl ? "D" : "H";
  if (t === 10) return up >= 2 && up <= 9 && dbl ? "D" : "H";
  if (t === 9) return up >= 3 && up <= 6 && dbl ? "D" : "H";
  return "H";
}

// ---------------------------------------------------------------- round
// Escrow model per the spec: the caller has already moved `bet` out of the
// bankroll; `free` is what is left and gates doubles and splits. The round
// returns the total staked and the total returned — never a signed delta.

export function playRound(shoe, bet, free, rules, c) {
  maybeReshuffle(shoe);

  const hands = [[draw(shoe), draw(shoe)]];
  const dealer = [draw(shoe), draw(shoe)];
  const up = dealer[0];
  const stakes = [bet];
  const split = [false];
  const doubled = [false];
  const locked = [false];
  const surrendered = [false];
  let staked = bet;

  const pNat = isNatural(hands[0]);
  const dNat = isNatural(dealer);
  if (pNat || dNat) {
    let ret = 0;
    if (pNat && dNat) ret = bet + (c.horseshoe ? 0.25 * bet : 0);
    else if (pNat) ret = bet * (1 + rules.bjPayout);
    else ret = c.cushion ? 0.15 * bet : 0;
    if (c.rebate) ret += c.rebate * staked;
    return { staked, returned: ret, hands: 1, doubles: 0, splits: 0 };
  }

  let freeLeft = free;
  let splitCount = 0;
  let doubleCount = 0;

  for (let i = 0; i < hands.length; i++) {
    if (locked[i]) continue;
    for (;;) {
      const h = hands[i];
      const { total: t } = total(h);
      if (t >= 21) break;

      const pair = h.length === 2 && h[0] === h[1];
      const canSplit = pair && hands.length < rules.maxHands && freeLeft >= stakes[i];
      const canDouble = h.length === 2 && freeLeft >= stakes[i] && (!split[i] || rules.das);
      const canSurrender = rules.surrender && h.length === 2 && !split[i] && hands.length === 1;

      const a = bookAction(h, up, canDouble, canSplit, canSurrender, rules.das);

      if (a === "R") {
        surrendered[i] = true;
        break;
      }
      if (a === "P") {
        freeLeft -= stakes[i];
        staked += stakes[i];
        splitCount++;
        const moved = h.pop();
        const nh = [moved];
        hands.push(nh);
        stakes.push(stakes[i]);
        split[i] = true;
        split.push(true);
        doubled.push(false);
        surrendered.push(false);
        h.push(draw(shoe));
        nh.push(draw(shoe));
        // Split aces take one card each and are done; never resplit.
        if (moved === 1) {
          locked[i] = true;
          locked.push(true);
          break;
        }
        locked.push(false);
        continue;
      }
      if (a === "D") {
        freeLeft -= stakes[i];
        staked += stakes[i];
        stakes[i] *= 2;
        doubled[i] = true;
        doubleCount++;
        h.push(draw(shoe));
        break;
      }
      if (a === "H") {
        h.push(draw(shoe));
        continue;
      }
      break; // stand
    }
  }

  let anyLive = false;
  for (let i = 0; i < hands.length; i++) {
    if (!surrendered[i] && total(hands[i]).total <= 21) anyLive = true;
  }
  if (anyLive) {
    // S17: the dealer stands on every 17, soft included.
    for (;;) {
      const { total: dt } = total(dealer);
      if (dt >= 17) break;
      dealer.push(draw(shoe));
    }
  }
  const dt = total(dealer).total;
  const dBust = dt > 21;

  let returned = 0;
  for (let i = 0; i < hands.length; i++) {
    const stake = stakes[i];
    if (surrendered[i]) {
      returned += stake * rules.surrenderReturn;
      continue;
    }
    const pt = total(hands[i]).total;
    let result;
    if (pt > 21) result = "loss";
    else if (dBust || pt > dt) result = "win";
    else if (pt < dt) result = "loss";
    else result = "push";

    if (result === "win") {
      let r = stake * 2;
      if (c.luckyPenny) r += 0.1 * stake;
      if (c.tipJar && dBust) r += 0.15 * stake;
      if (c.doubleAgent && doubled[i]) r += 0.5 * stake;
      // Ace in the Hole: any winning 21 pays at the blackjack rate. Naturals
      // already left above, so every 21 reaching here is a drawn or post-split 21.
      if (c.aceInHole && pt === 21) r += (rules.bjPayout - 1) * stake;
      returned += r;
    } else if (result === "push") {
      returned += stake + (c.horseshoe ? 0.25 * stake : 0);
    } else {
      if (c.cushion) returned += 0.15 * stake;
    }
  }

  // Test-only: a flat rebate on everything staked, used to build a driftless
  // control game so the ladder's gambler's-ruin logic can be checked on its own.
  if (c.rebate) returned += c.rebate * staked;

  return { staked, returned, hands: hands.length, doubles: doubleCount, splits: splitCount };
}
