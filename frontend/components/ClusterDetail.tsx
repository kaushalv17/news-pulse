"use client";
import { useEffect, useState } from "react";
import { fetchCluster } from "@/lib/api";
import { ClusterDetail as ClusterDetailType } from "@/lib/types";

const SRC_COLORS: Record<string, string> = {
  BBC: "#ff6b6b",
  Guardian: "#4dabf7",
  NPR: "#9775fa",
};

export function ClusterDetail({ id }: { id: number }) {
  const [data, setData] = useState<ClusterDetailType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchCluster(id).then((d) => {
      if (active) {
        setData(d);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <div className="font-marker text-lg text-[#6b6354]">Unfolding articles…</div>;
  if (!data) return <div className="font-marker text-lg text-[#6b6354]">Hmm, nothing here.</div>;

  return (
    <div className="space-y-4">
      <h2 className="font-hand text-3xl font-bold text-[#3a3226]">{data.label}</h2>
      <p className="font-marker text-[#ff922b]">📎 {data.articleCount} articles in this fold</p>
      <ul className="space-y-3">
        {data.articles.map((a, i) => {
          const color = SRC_COLORS[a.source] || "#51cf66";
          const noteStyle = {
            borderColor: "rgba(58, 50, 38, 0.12)",
            backgroundColor: "#fffdf8",
            animation: "popIn 0.35s ease both",
            animationDelay: `${Math.min(i * 0.04, 0.4)}s`,
          };
          const badgeStyle = { backgroundColor: color };
          return (
            <li
              key={a.url}
              className="rounded-2xl border-2 p-4 transition-transform hover:-translate-y-0.5"
              style={noteStyle}
            >
              <a
                href={a.url}
                target="_blank"
                rel="noreferrer"
                className="font-marker text-lg text-[#3a3226] hover:underline"
              >
                {a.title}
              </a>
              <div className="font-marker mt-2 flex items-center gap-2 text-sm text-[#6b6354]">
                <span className="rounded-full px-2 py-0.5 text-[#fffdf8]" style={badgeStyle}>
                  {a.source}
                </span>
                <span>{new Date(a.publishedAt).toLocaleString()}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}