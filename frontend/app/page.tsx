"use client";
import { useEffect, useMemo, useState } from "react";
import { fetchTimeline } from "@/lib/api";
import { TimelineCluster } from "@/lib/types";
import { Timeline } from "@/components/Timeline";
import { ClusterDetail } from "@/components/ClusterDetail";
import { SourceFilter } from "@/components/SourceFilter";
import { RefreshButton } from "@/components/RefreshButton";

const headerStyle = { animation: "popIn 0.5s ease both" };
const floatStyle = { animation: "floaty 3s ease-in-out infinite" };
const filterStyle = { animation: "popIn 0.5s ease both", animationDelay: "0.05s" };
const timelineStyle = { animation: "popIn 0.5s ease both", animationDelay: "0.1s" };
const detailStyle = { animation: "popIn 0.4s ease both" };

export default function Home() {
  const [clusters, setClusters] = useState<TimelineCluster[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [activeSources, setActiveSources] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await fetchTimeline();
    setClusters(data);
    const all = new Set<string>();
    data.forEach((c) => c.sources?.forEach((s) => all.add(s)));
    setActiveSources((prev) => (prev.size === 0 ? all : prev));
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const allSources = useMemo(() => {
    const s = new Set<string>();
    clusters.forEach((c) => c.sources?.forEach((x) => s.add(x)));
    return Array.from(s).sort();
  }, [clusters]);

  const visible = useMemo(
    () => clusters.filter((c) => c.sources?.some((s) => activeSources.has(s))),
    [clusters, activeSources]
  );

  function toggleSource(s: string) {
    setActiveSources((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 space-y-8">
      <header
        className="paper-card doodle-border flex flex-wrap items-center justify-between gap-4 px-7 py-6"
        style={headerStyle}
      >
        <div className="flex items-center gap-4">
          <span className="text-5xl" style={floatStyle}>
            📰
          </span>
          <div>
            <h1 className="font-hand text-5xl font-bold leading-none text-[#3a3226]">News Pulse</h1>
            <p className="font-marker text-lg text-[#9775fa]">a paper-fold timeline of the world&apos;s stories</p>
          </div>
        </div>
        <RefreshButton onDone={load} />
      </header>

      <div style={filterStyle}>
        <SourceFilter sources={allSources} active={activeSources} onToggle={toggleSource} />
      </div>

      <section className="paper-card p-6" style={timelineStyle}>
        <span className="washi" />
        {loading ? (
          <div className="font-marker py-12 text-center text-xl text-[#6b6354]">
            ✂️ Unfolding the latest stories…
          </div>
        ) : (
          <Timeline clusters={visible} onSelect={setSelectedId} selectedId={selectedId} />
        )}
      </section>

      {selectedId && (
        <section className="paper-card p-6" style={detailStyle}>
          <span className="washi" />
          <ClusterDetail id={selectedId} />
        </section>
      )}
    </main>
  );
}