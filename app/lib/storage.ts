import { useSyncExternalStore } from "react";
import type { StoredData } from "@/app/types/game";

const STORAGE_KEY = "blackjack-app-data";
const DAILY_BONUS_COOLDOWN = 24 * 60 * 60 * 1000;

export const MIN_BET = 10;
export const MAX_BET = 5000;
export const DAILY_BONUS_AMOUNT = 1000;
export const REFILL_AMOUNT = 1000;

const DEFAULT_DATA: StoredData = {
  currency: { balance: 10000, lastDailyBonus: null },
  stats: {
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    pushes: 0,
    blackjacks: 0,
    strategyFollowed: 0,
    strategyDeviated: 0,
  },
  practice: { answered: 0, correct: 0, bestStreak: 0 },
  settings: { hintsEnabled: true },
};

let cached: StoredData | null = null;
const listeners = new Set<() => void>();

function load(): StoredData {
  try {
    const stored: Partial<StoredData> = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "{}"
    );
    // Merge with defaults so data saved by older versions still loads
    return {
      currency: { ...DEFAULT_DATA.currency, ...stored.currency },
      stats: { ...DEFAULT_DATA.stats, ...stored.stats },
      practice: { ...DEFAULT_DATA.practice, ...stored.practice },
      settings: { ...DEFAULT_DATA.settings, ...stored.settings },
    };
  } catch (error) {
    console.error("Error loading stored data:", error);
    return DEFAULT_DATA;
  }
}

export function getStoredData(): StoredData {
  cached ??= load();
  return cached;
}

export function updateStoredData(
  update: (data: StoredData) => StoredData
): void {
  cached = update(getStoredData());
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cached));
  } catch (error) {
    console.error("Error saving stored data:", error);
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  const onStorage = (event: StorageEvent): void => {
    // Another tab changed the data
    if (event.key === STORAGE_KEY || event.key === null) {
      cached = null;
      listener();
    }
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

// Saved data, or null during server rendering and hydration
export function useStoredData(): StoredData | null {
  return useSyncExternalStore(subscribe, getStoredData, () => null);
}

export function isDailyBonusAvailable(): boolean {
  const { lastDailyBonus } = getStoredData().currency;
  return (
    lastDailyBonus === null ||
    Date.now() - lastDailyBonus >= DAILY_BONUS_COOLDOWN
  );
}

export function useDailyBonusAvailable(): boolean {
  return useSyncExternalStore(subscribe, isDailyBonusAvailable, () => false);
}

export function addChips(amount: number): void {
  updateStoredData((data) => ({
    ...data,
    currency: { ...data.currency, balance: data.currency.balance + amount },
  }));
}

export function claimDailyBonus(): void {
  if (!isDailyBonusAvailable()) return;
  updateStoredData((data) => ({
    ...data,
    currency: {
      balance: data.currency.balance + DAILY_BONUS_AMOUNT,
      lastDailyBonus: Date.now(),
    },
  }));
}

export function setHintsEnabled(hintsEnabled: boolean): void {
  updateStoredData((data) => ({
    ...data,
    settings: { ...data.settings, hintsEnabled },
  }));
}
