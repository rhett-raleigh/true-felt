export type Suit = "hearts" | "diamonds" | "clubs" | "spades";
export type Rank =
  | "A"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K";

export interface Card {
  suit: Suit;
  rank: Rank;
}

export interface HandValue {
  total: number; // Best total: an Ace counts as 11 when that doesn't bust
  isSoft: boolean; // An Ace is currently counted as 11
  isBust: boolean;
}

export type GameAction = "hit" | "stand" | "double" | "split" | "surrender";

export type HandOutcome =
  | "blackjack"
  | "win"
  | "push"
  | "loss"
  | "bust"
  | "surrender";

export interface PlayerHand {
  cards: Card[];
  bet: number; // Includes the extra bet after a double
  isSplitAce: boolean; // Split Aces get one card and no further action
  outcome: HandOutcome | null; // Set once the round is settled
}

export interface Round {
  phase: "player-turn" | "settled";
  hands: PlayerHand[]; // More than one after a split
  activeHand: number;
  dealer: Card[]; // The first card is the up card, the second is the hole card
  shoe: Card[];
  shoeIndex: number;
  net: number; // Chips won or lost across all hands, set once settled
}

export interface Recommendation {
  action: GameAction;
  reason: string;
}

// How the player's last move compared with the book
export interface MoveFeedback {
  played: GameAction;
  book: GameAction;
  reason: string;
  isCorrect: boolean;
}

export interface GameStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  pushes: number;
  blackjacks: number;
  strategyFollowed: number;
  strategyDeviated: number;
}

export interface PracticeStats {
  answered: number;
  correct: number;
  bestStreak: number;
}

export interface StoredData {
  currency: {
    balance: number;
    lastDailyBonus: number | null; // Timestamp
  };
  stats: GameStats;
  practice: PracticeStats;
  settings: {
    hintsEnabled: boolean;
  };
}
