import type { Card, Suit } from "@/app/types/game";

const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

interface PlayingCardProps {
  card: Card | null; // null is a face-down card
  isSmall: boolean;
}

function PlayingCard({ card, isSmall }: PlayingCardProps) {
  const size = isSmall ? "h-16 w-11 text-lg" : "h-24 w-17 text-2xl";

  if (!card) {
    return (
      <div
        role="img"
        aria-label="Face-down card"
        className={`${size} deal rounded-md border-4 border-white bg-[repeating-linear-gradient(45deg,#8f2b25_0_5px,#a83a33_5px_10px)] shadow-md`}
      />
    );
  }

  const isRed = card.suit === "hearts" || card.suit === "diamonds";
  return (
    <div
      role="img"
      aria-label={`${card.rank} of ${card.suit}`}
      className={`${size} deal flex flex-col justify-between rounded-md bg-white px-1.5 py-1 font-display font-bold leading-none shadow-md ${
        isRed ? "text-[#b3261e]" : "text-[#14211a]"
      }`}
    >
      <span>{card.rank}</span>
      <span className={`self-end ${isSmall ? "text-xl" : "text-4xl"}`}>
        {SUIT_SYMBOLS[card.suit]}
        {"\uFE0E"}
      </span>
    </div>
  );
}

interface CardRowProps {
  cards: (Card | null)[];
  isSmall?: boolean;
}

export default function CardRow({ cards, isSmall = false }: CardRowProps) {
  // Long hands overlap so they stay on one line
  const overlap = cards.length > 4 ? (isSmall ? "-ml-5" : "-ml-8") : "ml-1.5";

  return (
    <div className="flex justify-center">
      {cards.map((card, index) => (
        <div
          key={`${index}-${card ? "up" : "down"}`}
          className={index > 0 ? overlap : ""}
        >
          <PlayingCard card={card} isSmall={isSmall} />
        </div>
      ))}
    </div>
  );
}
