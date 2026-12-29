"use client";

import { formatChips } from "@/app/lib/labels";
import { addChips, MAX_BET, MIN_BET, REFILL_AMOUNT } from "@/app/lib/storage";

const CHIPS = [10, 25, 100, 500];

interface BettingControlsProps {
  balance: number;
  bet: number;
  onBetChange: (bet: number) => void;
  onDeal: () => void;
}

export default function BettingControls({
  balance,
  bet,
  onBetChange,
  onDeal,
}: BettingControlsProps) {
  if (balance < MIN_BET) {
    return (
      <div className="flex flex-col gap-3">
        <p>
          You&apos;re out of chips. It happens to good players too. Take{" "}
          {formatChips(REFILL_AMOUNT)} more and keep going.
        </p>
        <button
          type="button"
          onClick={() => addChips(REFILL_AMOUNT)}
          className="min-h-13 rounded-lg bg-brand text-lg font-semibold text-on-brand"
        >
          Get {formatChips(REFILL_AMOUNT)} free chips
        </button>
      </div>
    );
  }

  const maxBet = Math.min(MAX_BET, balance);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="font-display text-2xl font-semibold lining-nums tabular-nums">
          Bet {formatChips(bet)}
        </p>
        <button
          type="button"
          disabled={bet === 0}
          onClick={() => onBetChange(0)}
          className="px-3 text-muted disabled:opacity-35"
        >
          Clear
        </button>
      </div>
      <div className="flex justify-between gap-2">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={bet + chip > maxBet}
            onClick={() => onBetChange(bet + chip)}
            aria-label={`Add ${chip} to your bet`}
            className="size-15 rounded-full border-4 border-dashed border-white bg-chip font-display text-xl font-bold text-[#14211a] shadow ring-2 ring-chip enabled:active:scale-95 disabled:opacity-35"
          >
            {chip}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={bet < MIN_BET || bet > maxBet}
        onClick={onDeal}
        className="min-h-13 rounded-lg bg-brand text-lg font-semibold text-on-brand disabled:opacity-35"
      >
        Deal
      </button>
    </div>
  );
}
