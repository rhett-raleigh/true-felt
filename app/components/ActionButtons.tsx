import type { GameAction } from "@/app/types/game";
import { ACTION_LABELS } from "@/app/lib/labels";

const ACTIONS: GameAction[] = ["hit", "stand", "double", "split", "surrender"];

interface ActionButtonsProps {
  legal: GameAction[];
  recommended?: GameAction;
  onAction: (action: GameAction) => void;
}

export default function ActionButtons({
  legal,
  recommended,
  onAction,
}: ActionButtonsProps) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {ACTIONS.map((action, index) => (
        <button
          key={action}
          type="button"
          disabled={!legal.includes(action)}
          onClick={() => onAction(action)}
          className={`min-h-13 rounded-lg border-2 font-semibold disabled:opacity-35 ${
            index < 2 ? "col-span-3 text-lg" : "col-span-2"
          } ${
            action === recommended
              ? "border-chip bg-chip text-[#14211a]"
              : "border-line bg-surface enabled:hover:border-brand"
          }`}
        >
          {ACTION_LABELS[action]}
        </button>
      ))}
    </div>
  );
}
