"use client";
import { useState } from "react";
import { triggerIngest, fetchJobStatus } from "@/lib/api";

export function RefreshButton({ onDone }: { onDone: () => void }) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    setStatus("starting...");
    try {
      const { jobId } = await triggerIngest();
      setStatus("running...");
      const poll = setInterval(async () => {
        const s = await fetchJobStatus(jobId);
        setStatus(s.status);
        if (s.status === "done" || s.status === "failed") {
          clearInterval(poll);
          setBusy(false);
          if (s.status === "done") onDone();
        }
      }, 2000);
    } catch {
      setStatus("error");
      setBusy(false);
    }
  }

  const btnStyle = {
    backgroundColor: busy ? "#ffd43b" : "#51cf66",
    boxShadow: "3px 4px 0 rgba(58, 50, 38, 0.22)",
  };

  return (
    <button
      onClick={handleClick}
      disabled={busy}
      className="btn-wiggle font-marker rounded-full border-2 border-[#3a3226] px-5 py-2 text-lg text-[#3a3226] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
      style={btnStyle}
    >
      {busy ? `🌀 ${status}` : "✨ Refresh data"}
    </button>
  );
}