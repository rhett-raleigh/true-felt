// Run layer: the 8-table ladder, the shop, and the charm effects that move money.
// Numbers come straight from tickets 01 and 02.

import { mulberry32, hashSeed, createShoe, playRound } from "./engine.mjs";

export const START_BANKROLL = 200;

// gapUnits and bonusUnits are the AUTHORED values (ticket 02); the target is
// recomputed per run from the bankroll actually carried in.
export const LADDER = [
  { i: 1, name: "Sawdust Joint", minBet: 5,   gapUnits: 10, bonusUnits: 5, shop: true  },
  { i: 2, name: "Riverboat",     minBet: 10,  gapUnits: 8,  bonusUnits: 5, shop: true  },
  { i: 3, name: "Downtown Pit",  minBet: 15,  gapUnits: 9,  bonusUnits: 5, shop: true  },
  { i: 4, name: "The Strip",     minBet: 25,  gapUnits: 9,  bonusUnits: 5, shop: true  },
  { i: 5, name: "High Limit",    minBet: 40,  gapUnits: 9,  bonusUnits: 5, shop: true  },
  { i: 6, name: "The Salon",     minBet: 60,  gapUnits: 10, bonusUnits: 5, shop: true  },
  { i: 7, name: "Private Table", minBet: 100, gapUnits: 10, bonusUnits: 5, shop: true  },
  { i: 8, name: "Whale Room",    minBet: 200, gapUnits: 9,  bonusUnits: 0, shop: false },
];

export const BASE_RULES = {
  decks: 6,
  penetration: 0.75,
  das: false,
  maxHands: 2,
  surrender: false,
  surrenderReturn: 0.5,
  bjPayout: 1.5,
};

// Ticket 01's catalog. `key` is the flag the engine reads for settlement charms.
export const CHARMS = [
  { id: "luckyPenny",     name: "Lucky Penny",      rarity: "common",    price: 60,  kind: "settle" },
  { id: "piggyBank",      name: "Piggy Bank",       rarity: "common",    price: 70,  kind: "table"  },
  { id: "couponBook",     name: "Coupon Book",      rarity: "common",    price: 50,  kind: "shop"   },
  { id: "beginnersCharm", name: "Beginner's Charm", rarity: "common",    price: 55,  kind: "hint"   },
  { id: "horseshoe",      name: "Worn Horseshoe",   rarity: "common",    price: 60,  kind: "settle" },
  { id: "tipJar",         name: "Tip Jar",          rarity: "common",    price: 65,  kind: "settle" },
  { id: "cushion",        name: "Cushion",          rarity: "common",    price: 75,  kind: "settle" },
  { id: "chipPolish",     name: "Chip Polish",      rarity: "common",    price: 50,  kind: "shop"   },
  { id: "doubleAgent",    name: "Double Agent",     rarity: "uncommon",  price: 120, kind: "settle" },
  { id: "splitDecision",  name: "Split Decision",   rarity: "uncommon",  price: 110, kind: "rules"  },
  { id: "whiteFlag",      name: "White Flag",       rarity: "uncommon",  price: 100, kind: "rules"  },
  { id: "studyNotes",     name: "Study Notes",      rarity: "uncommon",  price: 130, kind: "table"  },
  { id: "rabbitsFoot",    name: "Rabbit's Foot",    rarity: "uncommon",  price: 140, kind: "shop"   },
  { id: "goldenAce",      name: "Golden Ace",       rarity: "rare",      price: 240, kind: "rules"  },
  { id: "aceInHole",      name: "Ace in the Hole",  rarity: "rare",      price: 220, kind: "settle" },
  { id: "secondWind",     name: "Second Wind",      rarity: "rare",      price: 260, kind: "save"   },
  { id: "phoenix",        name: "Phoenix Feather",  rarity: "legendary", price: 400, kind: "save"   },
];

const BY_ID = Object.fromEntries(CHARMS.map((c) => [c.id, c]));
const RARITY_ORDER = ["common", "uncommon", "rare", "legendary"];
const BASE_WEIGHTS = { common: 60, uncommon: 28, rare: 10, legendary: 2 };
const RABBIT_WEIGHTS = { common: 40, uncommon: 33, rare: 22, legendary: 5 };

// Buy priority for the greedy shopper, best first. Ordered by measured
// per-hand EV (see measure-charms), with the two death saves promoted because
// their value is survival, which per-hand EV does not price.
export const GREEDY_PRIORITY = [
  "phoenix", "cushion", "luckyPenny", "secondWind", "aceInHole", "tipJar",
  "doubleAgent", "studyNotes", "goldenAce", "piggyBank", "horseshoe",
  "couponBook", "splitDecision", "whiteFlag", "rabbitsFoot", "chipPolish",
  "beginnersCharm",
];

function charmFlags(held) {
  return {
    luckyPenny: held.has("luckyPenny"),
    horseshoe: held.has("horseshoe"),
    tipJar: held.has("tipJar"),
    cushion: held.has("cushion"),
    doubleAgent: held.has("doubleAgent"),
    aceInHole: held.has("aceInHole"),
    rebate: 0,
  };
}

function rulesFor(held) {
  const r = { ...BASE_RULES };
  if (held.has("splitDecision")) {
    r.das = true;
    r.maxHands = 4;
  }
  if (held.has("whiteFlag")) {
    r.surrender = true;
    r.surrenderReturn = 0.75;
  }
  if (held.has("goldenAce")) r.bjPayout = 2.0;
  return r;
}

function rollShop(rng, held, tableIdx, slots = 3) {
  const weights = held.has("rabbitsFoot") ? RABBIT_WEIGHTS : BASE_WEIGHTS;
  const priceMul = Math.pow(1.5, tableIdx); // tableIdx 0 = the shop after table 1
  const discount = held.has("couponBook") ? 0.75 : 1;
  const offer = [];
  const taken = new Set();
  for (let s = 0; s < slots; s++) {
    // Draw a rarity, then a charm of that rarity not already held or offered.
    let pick = null;
    for (let attempt = 0; attempt < 12 && !pick; attempt++) {
      let roll = rng() * 100;
      let rarity = "common";
      for (const r of RARITY_ORDER) {
        if (roll < weights[r]) { rarity = r; break; }
        roll -= weights[r];
      }
      const pool = CHARMS.filter(
        (c) => c.rarity === rarity && !held.has(c.id) && !taken.has(c.id)
      );
      if (pool.length) pick = pool[(rng() * pool.length) | 0];
    }
    if (!pick) {
      const pool = CHARMS.filter((c) => !held.has(c.id) && !taken.has(c.id));
      if (!pool.length) break;
      pick = pool[(rng() * pool.length) | 0];
    }
    taken.add(pick.id);
    offer.push({ id: pick.id, price: Math.round(pick.price * priceMul * discount) });
  }
  return offer;
}

// policy: "none" | "greedy" | "cheap"
// reserveUnits: the Shop refuses a purchase leaving less than this many units of
//   the NEXT table. Ticket 02 set it at 1 ("a fatter buffer would be paternalistic").
// maxBuys: how many charms one shop visit will buy.
function shop(rng, held, tableIdx, bankroll, nextMinBet, policy, reserveUnits = 1, maxBuys = 99) {
  if (policy === "none") return bankroll;
  const floor = reserveUnits * nextMinBet;
  let bought = 0;
  let offer = rollShop(rng, held, tableIdx);
  // Chip Polish grants a free reroll; take it if nothing is affordable.
  if (held.has("chipPolish")) {
    const affordable = offer.some((o) => bankroll - o.price >= floor);
    if (!affordable) offer = rollShop(rng, held, tableIdx);
  }
  for (;;) {
    if (held.size >= 5 || bought >= maxBuys) break;
    const buyable = offer.filter((o) => bankroll - o.price >= floor);
    if (!buyable.length) break;
    let pick;
    if (policy === "cheap") {
      pick = buyable.reduce((a, b) => (b.price < a.price ? b : a));
    } else {
      pick = buyable.reduce((a, b) =>
        GREEDY_PRIORITY.indexOf(b.id) < GREEDY_PRIORITY.indexOf(a.id) ? b : a
      );
    }
    bankroll -= pick.price;
    held.add(pick.id);
    bought++;
    offer = offer.filter((o) => o.id !== pick.id);
  }
  return bankroll;
}

export function playRun(seedNum, cfg) {
  const rng = mulberry32(seedNum);
  const shoe = createShoe(BASE_RULES.decks, rng, BASE_RULES.penetration);
  const ladder = cfg.ladder ?? LADDER;
  let bankroll = cfg.start ?? START_BANKROLL;
  const held = new Set(cfg.startCharms ?? []);
  const handsPerTable = [];
  let totalHands = 0;
  let phoenixUsed = false;

  for (let t = 0; t < ladder.length; t++) {
    const T = ladder[t];
    const target = bankroll + T.gapUnits * T.minBet;
    let hands = 0;
    let secondWindUsed = false; // table-scoped state
    const flags = charmFlags(held);
    flags.rebate = cfg.rebate ?? 0;
    const rules = rulesFor(held);

    while (bankroll < target) {
      if (bankroll < T.minBet) {
        return { result: "dead", table: T.i, hands: totalHands, handsPerTable, charms: held.size, bankroll };
      }
      const units = Math.min(cfg.betUnits, 5, Math.floor(bankroll / T.minBet));
      const bet = units * T.minBet;
      bankroll -= bet; // initial stake into escrow; what is left gates double/split
      const r = playRound(shoe, bet, bankroll, rules, flags);
      bankroll -= r.staked - bet; // doubles and splits commit further escrow
      bankroll += r.returned;
      hands++;
      totalHands++;

      if (bankroll < T.minBet && bankroll < target) {
        // Death saves, cheaper first, at most one per death event.
        if (held.has("secondWind") && !secondWindUsed) {
          secondWindUsed = true;
          bankroll = T.minBet;
        } else if (held.has("phoenix") && !phoenixUsed) {
          phoenixUsed = true;
          bankroll = 20 * T.minBet;
        }
      }
      if (hands > cfg.handCap) {
        return { result: "stalled", table: T.i, hands: totalHands, handsPerTable, charms: held.size, bankroll };
      }
    }

    handsPerTable.push(hands);

    if (cfg.bonuses) {
      bankroll += T.bonusUnits * T.minBet;
      if (held.has("piggyBank")) bankroll += 20 * T.minBet;
      // The sim plays the book perfectly, so Study Notes' >=90% gate always
      // passes. This is an upper bound on its real contribution.
      if (held.has("studyNotes") && T.bonusUnits > 0) bankroll += 40 * T.minBet;
    }

    if (T.shop) {
      bankroll = shop(rng, held, t, bankroll, ladder[t + 1].minBet, cfg.policy, cfg.reserveUnits ?? 1, cfg.maxBuys ?? 99);
    }
  }

  return { result: "victory", table: 9, hands: totalHands, handsPerTable, charms: held.size, bankroll };
}

export function simulate(n, cfg, seedPrefix = "s") {
  const c = { betUnits: 2, bonuses: true, policy: "greedy", handCap: 20000, ...cfg };
  const deaths = new Array(9).fill(0);
  const reached = new Array(9).fill(0); // reached[i] = runs that started table i
  const handsAtTable = Array.from({ length: 8 }, () => []);
  let victories = 0;
  let stalled = 0;
  let totalHands = 0;
  let charmSum = 0;

  for (let k = 0; k < n; k++) {
    const r = playRun(hashSeed(seedPrefix + k), c);
    totalHands += r.hands;
    charmSum += r.charms;
    for (let i = 1; i <= (r.result === "victory" ? 8 : r.table); i++) reached[i]++;
    r.handsPerTable.forEach((h, i) => handsAtTable[i].push(h));
    if (r.result === "victory") victories++;
    else if (r.result === "stalled") stalled++;
    else deaths[r.table]++;
  }

  const clearedAfter = new Array(9).fill(0);
  for (let i = 1; i <= 8; i++) clearedAfter[i] = reached[i] - deaths[i];

  return {
    n, cfg: c, victories, stalled, deaths, reached, clearedAfter, handsAtTable,
    winRate: victories / n,
    avgHands: totalHands / n,
    avgCharms: charmSum / n,
  };
}
