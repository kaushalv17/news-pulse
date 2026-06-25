"use client";

const COLORS = ["#ff6b6b", "#4dabf7", "#51cf66", "#ffd43b", "#9775fa", "#f783ac", "#ff922b"];

interface Props {
  sources: string[];
  active: Set<string>;
  onToggle: (source: string) => void;
}

export function SourceFilter({ sources, active, onToggle }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="font-marker text-lg text-[#6b6354]">sources:</span>
      {sources.map((s, i) => {
        const color = COLORS[i % COLORS.length];
        const on = active.has(s);
        const chipStyle = {
          borderColor: color,
          backgroundColor: on ? color : "transparent",
          color: on ? "#fffdf8" : color,
          transform: `rotate(${(i % 2 === 0 ? -1 : 1) * 2}deg)`,
          boxShadow: on ? "2px 3px 0 rgba(58, 50, 38, 0.18)" : "none",
        };
        return (
          <button
            key={s}
            onClick={() => onToggle(s)}
            className="font-marker rounded-full border-2 px-4 py-1 text-lg transition-transform hover:-translate-y-0.5 active:translate-y-0"
            style={chipStyle}
          >
            {s}
          </button>
        );
      })}
    </div>
  );
}