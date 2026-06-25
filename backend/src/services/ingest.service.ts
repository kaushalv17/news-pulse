import { env } from "../config/env";

export async function triggerIngest(): Promise<{ jobId: string }> {
  const res = await fetch(`${env.pythonServiceUrl}/run`, { method: "POST" });
  if (!res.ok) throw new Error(`Pipeline trigger failed: ${res.status}`);
  return (await res.json()) as { jobId: string };
}

export async function getIngestStatus(jobId: string) {
  const res = await fetch(`${env.pythonServiceUrl}/status/${jobId}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Status check failed: ${res.status}`);
  return res.json();
}