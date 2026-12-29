import {
  CODE_LABELS,
  DEALER_COLUMNS,
  HARD_ROWS,
  PAIR_ROWS,
  SOFT_ROWS,
} from "@/app/lib/strategy";

// Dark text on every color, so the letters stay readable in both themes
const CODE_COLORS: Record<string, string> = {
  H: "bg-[#f3a99f]",
  S: "bg-[#ecd98a]",
  D: "bg-[#93cfa9]",
  E: "bg-[#93cfa9]",
  P: "bg-[#a5c4ee]",
  R: "bg-[#d3bfe6]",
};
const CODE_TEXT: Record<string, string> = { D: "Dh", E: "Ds", R: "Rh" };

const HARD_LABELS: Record<string, string> = { "8": "5–8", "17": "17+" };
const SOFT_LABELS: Record<string, string> = { "19": "A,8+" };

interface Section {
  title: string;
  rows: [label: string, codes: string][];
}

const SECTIONS: Section[] = [
  {
    title: "Hard totals",
    rows: Object.entries(HARD_ROWS).map(([k, v]) => [HARD_LABELS[k] ?? k, v]),
  },
  {
    title: "Soft totals",
    // Soft 12 is a pair of Aces, which the pairs table covers
    rows: Object.entries(SOFT_ROWS)
      .filter(([k]) => k !== "12")
      .map(([k, v]) => [SOFT_LABELS[k] ?? `A,${+k - 11}`, v]),
  },
  {
    title: "Pairs",
    rows: Object.entries(PAIR_ROWS).map(([k, v]) => [`${k},${k}`, v]),
  },
];

export default function StrategyChart() {
  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {Object.entries(CODE_LABELS).map(([code, label]) => (
          <li key={code} className="flex items-center gap-2">
            <Swatch code={code} className="w-8 rounded" />
            {label}
          </li>
        ))}
      </ul>
      {SECTIONS.map(({ title, rows }) => (
        <table key={title} className="w-full table-fixed border-separate border-spacing-0.5 text-sm">
          <caption className="pb-2 text-left font-display text-xl font-semibold">
            {title}
          </caption>
          <thead>
            <tr>
              <th scope="col" className="w-12 text-left text-xs font-normal text-muted">
                You
              </th>
              {DEALER_COLUMNS.map((dealer) => (
                <th key={dealer} scope="col" className="font-semibold">
                  <span className="sr-only">Dealer </span>
                  {dealer}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, codes]) => (
              <tr key={label}>
                <th scope="row" className="text-left font-semibold">
                  {label}
                </th>
                {[...codes].map((code, i) => (
                  <td key={i} className="p-0">
                    <Swatch code={code} className="rounded-sm" />
                    <span className="sr-only">{CODE_LABELS[code]}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
}

function Swatch({ code, className }: { code: string; className: string }) {
  return (
    <span
      aria-hidden
      className={`flex h-7 items-center justify-center font-semibold text-[#14211a] ${CODE_COLORS[code]} ${className}`}
    >
      {CODE_TEXT[code] ?? code}
    </span>
  );
}
