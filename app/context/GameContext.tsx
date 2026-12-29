"use client";

import { createContext, ReactNode, useContext, useState } from "react";
import type { GameAction, MoveFeedback, Round } from "@/app/types/game";
import {
  applyAction,
  legalActions,
  startRound,
  totalBet,
} from "@/app/lib/gameEngine";
import { describeSituation } from "@/app/lib/labels";
import { getStoredData, updateStoredData } from "@/app/lib/storage";
import { getRecommendation } from "@/app/lib/strategy";

export interface Move extends MoveFeedback {
  situation: string;
}

interface GameContextType {
  round: Round | null;
  moves: Move[]; // Every move this round, compared with the book
  bet: number;
  setBet: (bet: number) => void;
  deal: () => void;
  act: (action: GameAction) => void;
  leaveTable: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Chips not already bet on the round in progress
export function chipsLeft(balance: number, round: Round | null): number {
  return round?.phase === "player-turn" ? balance - totalBet(round) : balance;
}

function saveResult({ net, hands }: Round): void {
  updateStoredData((data) => ({
    ...data,
    currency: { ...data.currency, balance: data.currency.balance + net },
    stats: {
      ...data.stats,
      gamesPlayed: data.stats.gamesPlayed + 1,
      wins: data.stats.wins + (net > 0 ? 1 : 0),
      losses: data.stats.losses + (net < 0 ? 1 : 0),
      pushes: data.stats.pushes + (net === 0 ? 1 : 0),
      blackjacks:
        data.stats.blackjacks + (hands[0].outcome === "blackjack" ? 1 : 0),
    },
  }));
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [round, setRound] = useState<Round | null>(null);
  const [moves, setMoves] = useState<Move[]>([]);
  const [bet, setBet] = useState(100);

  // The balance only changes when a round settles, so leaving mid-round
  // costs nothing
  const advance = (next: Round): void => {
    setRound(next);
    if (next.phase === "settled") saveResult(next);
  };

  const deal = (): void => {
    if (bet > getStoredData().currency.balance) return;
    setMoves([]);
    advance(startRound(bet));
  };

  const act = (action: GameAction): void => {
    if (!round) return;
    const legal = legalActions(
      round,
      chipsLeft(getStoredData().currency.balance, round)
    );
    if (!legal.includes(action)) return;

    const { cards } = round.hands[round.activeHand];
    const upCard = round.dealer[0];
    const book = getRecommendation(cards, upCard, legal);
    const isCorrect = action === book.action;

    setMoves([
      ...moves,
      {
        played: action,
        book: book.action,
        reason: book.reason,
        isCorrect,
        situation: describeSituation(cards, upCard),
      },
    ]);
    updateStoredData((data) => ({
      ...data,
      stats: {
        ...data.stats,
        strategyFollowed: data.stats.strategyFollowed + (isCorrect ? 1 : 0),
        strategyDeviated: data.stats.strategyDeviated + (isCorrect ? 0 : 1),
      },
    }));
    advance(applyAction(round, action));
  };

  const leaveTable = (): void => {
    setRound(null);
    setMoves([]);
  };

  return (
    <GameContext.Provider
      value={{ round, moves, bet, setBet, deal, act, leaveTable }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextType {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
