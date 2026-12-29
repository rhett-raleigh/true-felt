import type {
  Card,
  GameAction,
  HandOutcome,
  HandValue,
  PlayerHand,
  Rank,
  Round,
  Suit,
} from "@/app/types/game";

// Table rules: 6 decks, dealer stands on all 17s, double after split,
// late surrender, blackjack pays 3:2, split Aces get one card each.
// ios/TrueFelt/Core/Round.swift implements the same rules; run
// `npm run fixtures` after changing them so the iOS tests check parity.
export const NUM_DECKS = 6;
export const MAX_HANDS = 4;

const SUITS: Suit[] = ["hearts", "diamonds", "clubs", "spades"];
const RANKS: Rank[] = [
  "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K",
];

export function createShoe(numDecks: number = NUM_DECKS): Card[] {
  const shoe: Card[] = [];
  for (let deck = 0; deck < numDecks; deck++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        shoe.push({ suit, rank });
      }
    }
  }

  // Fisher-Yates shuffle
  for (let i = shoe.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shoe[i], shoe[j]] = [shoe[j], shoe[i]];
  }
  return shoe;
}

// Ace = 11, face cards = 10
export function cardValue(rank: Rank): number {
  if (rank === "A") return 11;
  if (rank === "J" || rank === "Q" || rank === "K") return 10;
  return parseInt(rank, 10);
}

export function evaluateHand(cards: Card[]): HandValue {
  const hardTotal = cards.reduce(
    (sum, card) => sum + (card.rank === "A" ? 1 : cardValue(card.rank)),
    0
  );
  const isSoft = cards.some((card) => card.rank === "A") && hardTotal <= 11;
  const total = isSoft ? hardTotal + 10 : hardTotal;
  return { total, isSoft, isBust: total > 21 };
}

export function isPair(cards: Card[]): boolean {
  return (
    cards.length === 2 && cardValue(cards[0].rank) === cardValue(cards[1].rank)
  );
}

function isNatural(cards: Card[]): boolean {
  return cards.length === 2 && evaluateHand(cards).total === 21;
}

export function totalBet(round: Round): number {
  return round.hands.reduce((sum, hand) => sum + hand.bet, 0);
}

// Deal a new round. The shoe is fresh each round and never runs out mid-round.
export function startRound(bet: number, shoe: Card[] = createShoe()): Round {
  if (!Number.isInteger(bet) || bet <= 0) {
    throw new Error(`Invalid bet amount: ${bet}`);
  }

  const cards = [shoe[0], shoe[2]];
  const dealer = [shoe[1], shoe[3]];
  const round: Round = {
    phase: "player-turn",
    hands: [{ cards, bet, isSplitAce: false, outcome: null }],
    activeHand: 0,
    dealer,
    shoe,
    shoeIndex: 4,
    net: 0,
  };

  // The dealer checks for blackjack before the player acts
  return isNatural(cards) || isNatural(dealer) ? settle(round) : round;
}

// Moves the active hand can make. `availableChips` is what's left after the
// bets already on the table, since doubling and splitting cost another bet.
export function legalActions(
  round: Round,
  availableChips: number = Infinity
): GameAction[] {
  if (round.phase !== "player-turn") return [];

  const hand = round.hands[round.activeHand];
  const actions: GameAction[] = ["hit", "stand"];
  const isFirstMove = hand.cards.length === 2;
  const canAddBet = availableChips >= hand.bet;

  if (isFirstMove && canAddBet) {
    actions.push("double");
    if (isPair(hand.cards) && round.hands.length < MAX_HANDS) {
      actions.push("split");
    }
  }
  if (isFirstMove && round.hands.length === 1) {
    actions.push("surrender");
  }
  return actions;
}

export function applyAction(round: Round, action: GameAction): Round {
  if (!legalActions(round).includes(action)) return round;

  const { activeHand, shoe, shoeIndex } = round;
  const hand = round.hands[activeHand];
  const replaceHand = (...replacement: PlayerHand[]): PlayerHand[] => [
    ...round.hands.slice(0, activeHand),
    ...replacement,
    ...round.hands.slice(activeHand + 1),
  ];

  switch (action) {
    case "hit":
      return skipFinishedHands({
        ...round,
        hands: replaceHand({ ...hand, cards: [...hand.cards, shoe[shoeIndex]] }),
        shoeIndex: shoeIndex + 1,
      });
    case "stand":
      return skipFinishedHands({ ...round, activeHand: activeHand + 1 });
    case "double":
      return skipFinishedHands({
        ...round,
        hands: replaceHand({
          ...hand,
          cards: [...hand.cards, shoe[shoeIndex]],
          bet: hand.bet * 2,
        }),
        shoeIndex: shoeIndex + 1,
        activeHand: activeHand + 1,
      });
    case "split": {
      const isSplitAce = hand.cards[0].rank === "A";
      const [first, second] = hand.cards.map((card, i) => ({
        ...hand,
        cards: [card, shoe[shoeIndex + i]],
        isSplitAce,
      }));
      return skipFinishedHands({
        ...round,
        hands: replaceHand(first, second),
        shoeIndex: shoeIndex + 2,
      });
    }
    case "surrender":
      return {
        ...round,
        phase: "settled",
        hands: [{ ...hand, outcome: "surrender" }],
        net: -Math.floor(hand.bet / 2),
      };
  }
}

// Move past hands with nothing left to decide; the dealer plays after the last
function skipFinishedHands(round: Round): Round {
  let activeHand = round.activeHand;
  while (activeHand < round.hands.length) {
    const hand = round.hands[activeHand];
    if (!hand.isSplitAce && evaluateHand(hand.cards).total < 21) {
      return { ...round, activeHand };
    }
    activeHand++;
  }
  return playDealer({ ...round, activeHand: round.hands.length - 1 });
}

function playDealer(round: Round): Round {
  const dealer = [...round.dealer];
  let shoeIndex = round.shoeIndex;

  // If every hand busted, the round is already lost and the dealer doesn't draw
  if (round.hands.some((hand) => !evaluateHand(hand.cards).isBust)) {
    while (evaluateHand(dealer).total < 17) {
      dealer.push(round.shoe[shoeIndex]);
      shoeIndex++;
    }
  }
  return settle({ ...round, dealer, shoeIndex });
}

function settle(round: Round): Round {
  const dealer = evaluateHand(round.dealer);
  const dealerNatural = isNatural(round.dealer);
  const wasSplit = round.hands.length > 1;

  const outcomeOf = (hand: PlayerHand): HandOutcome => {
    const player = evaluateHand(hand.cards);
    const natural = !wasSplit && isNatural(hand.cards);
    if (player.isBust) return "bust";
    if (natural && dealerNatural) return "push";
    if (natural) return "blackjack";
    if (dealerNatural) return "loss";
    if (dealer.isBust || player.total > dealer.total) return "win";
    return player.total === dealer.total ? "push" : "loss";
  };

  const hands = round.hands.map((hand) => ({
    ...hand,
    outcome: outcomeOf(hand),
  }));
  return {
    ...round,
    phase: "settled",
    hands,
    net: hands.reduce((sum, hand) => sum + payout(hand), 0),
  };
}

// Chips won or lost by a settled hand
function payout(hand: PlayerHand): number {
  switch (hand.outcome) {
    case "blackjack":
      return Math.floor(hand.bet * 1.5);
    case "win":
      return hand.bet;
    case "loss":
    case "bust":
      return -hand.bet;
    default:
      return 0;
  }
}
