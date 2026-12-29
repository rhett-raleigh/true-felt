import type { MoveFeedback } from "@/app/types/game";
import { ACTION_LABELS } from "@/app/lib/labels";

export default function Feedback({ move }: { move: MoveFeedback }) {
  return (
    <div>
      <p className={`font-semibold ${move.isCorrect ? "text-good" : "text-bad"}`}>
        {move.isCorrect
          ? `Correct: ${ACTION_LABELS[move.book].toLowerCase()}`
          : `You chose ${ACTION_LABELS[move.played].toLowerCase()}. The book says ${ACTION_LABELS[move.book].toLowerCase()}.`}
      </p>
      <p>{move.reason}</p>
    </div>
  );
}
