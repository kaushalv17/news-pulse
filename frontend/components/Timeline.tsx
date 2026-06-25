"use client";
import { TimelineCluster } from "@/lib/types";

const DOT_COLORS = ["#ff6b6b", "#4dabf7", "#51cf66", "#ffd43b", "#9775fa", "#f783ac", "#ff922b"];
const trackStyle = { backgroundColor: "rgba(58, 50, 38, 0.10)" };

interface Props {
  clusters: TimelineCluster[];
  onSelect: (id: number) => void;
  selectedId: number | null;
}

export function Timeline({ clusters, onSelect, selectedId }: Props) {
  if (clusters.length === 0) {
    return (
      <div className="font-marker py-12 text-center text-xl text-[#6b6354]">
        ✋ No stories yet — tap “Refresh data” to fold some in.
      </div>
    );
  }

  const times = clusters.map((c) => new Date(c.start).getTime());
  const windowMs = 3 * 24 * 60 * 60 * 1000;
  const max = Math.max(...times);
  const min = Math.max(Math.min(...times), max - windowMs);
  const span = Math.max(max - min, 1);
  const pct = (t: number) => Math.min(100, Math.max(0, ((t - min) / span) * 100));

  const sorted = [...clusters].sort(
    (a, b) => new Date(b.start).getTime() - new Date(a.start).getTime()
  );

  return (
    <div className="w-full">
      <div className="space-y-2 py-2">
        {sorted.map((c, i) => {
          const pos = pct(new Date(c.start).getTime());
          const selected = c.id === selectedId;
          const color = DOT_COLORS[i % DOT_COLORS.length];
          const rowStyle = {
            animation: "popIn 0.4s ease both",
            animationDelay: `${Math.min(i * 0.03, 0.5)}s`,
            borderColor: selected ? color : "rgba(58, 50, 38, 0.12)",
            backgroundColor: selected ? `${color}22` : "#fffdf8",
            boxShadow: selected ? "3px 4px 0 rgba(58, 50, 38, 0.18)" : "none",
          };
          const dotStyle = {
            left: `calc(${pos}% - 8px)`,
            backgroundColor: color,
            animation: "dotPulse 2.4s ease-in-out infinite",
          };
          const countStyle = { backgroundColor: `${color}33` };
          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              title={`${c.label} - ${c.articleCount} articles`}
              className="flex w-full items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left transition-transform hover:-translate-y-0.5"
              style={rowStyle}
            >
              <span className="font-marker w-44 shrink-0 truncate text-lg text-[#3a3226]">
                {c.label}
              </span>
              <span className="relative h-2 flex-1 rounded-full" style={trackStyle}>
                <span
                  className="absolute top-1/2 h-4 w-4 rounded-full border-2 border-[#fffdf8]"
                  style={dotStyle}
                />
              </span>
              <span className="font-marker w-32 shrink-0 text-right text-sm text-[#6b6354]">
                {new Date(c.start).toLocaleString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {" · "}
                <span className="inline-block rounded-full px-2 text-[#3a3226]" style={countStyle}>
                  {c.articleCount}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="font-marker mt-3 flex justify-between border-t-2 border-dashed border-[#3a322633] pt-2 text-sm text-[#6b6354]">
        <span>🕗 {new Date(min).toLocaleString()}</span>
        <span>{new Date(max).toLocaleString()} · now ✨</span>
      </div>
    </div>
  );
}