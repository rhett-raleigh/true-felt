"use client";

import { formatChips } from "@/app/lib/labels";
import {
  claimDailyBonus,
  DAILY_BONUS_AMOUNT,
  useDailyBonusAvailable,
} from "@/app/lib/storage";

export default function DailyBonus() {
  if (!useDailyBonusAvailable()) return null;

  return (
    <button
      type="button"
      onClick={claimDailyBonus}
      className="self-start rounded-lg bg-chip px-5 font-semibold text-[#14211a]"
    >
      Claim {formatChips(DAILY_BONUS_AMOUNT)} daily chips
    </button>
  );
}
