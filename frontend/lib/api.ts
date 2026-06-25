import { TimelineCluster, ClusterDetail, JobStatus } from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export async function fetchTimeline(): Promise<TimelineCluster[]> {
  const res = await fetch(`${BASE}/timeline`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load timeline");
  return res.json();
}

export async function fetchCluster(id: number): Promise<ClusterDetail> {
  const res = await fetch(`${BASE}/clusters/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load cluster");
  return res.json();
}

export async function triggerIngest(): Promise<{ jobId: string }> {
  const res = await fetch(`${BASE}/ingest/trigger`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to trigger ingest");
  return res.json();
}

export async function fetchJobStatus(jobId: string): Promise<JobStatus> {
  const res = await fetch(`${BASE}/ingest/status/${jobId}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch job status");
  return res.json();
}