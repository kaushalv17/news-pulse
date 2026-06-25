export interface TimelineCluster {
  id: number;
  label: string;
  start: string;
  end: string;
  articleCount: number;
  intensity: number;
  sources: string[];
}

export interface Article {
  title: string;
  source: string;
  url: string;
  publishedAt: string;
}

export interface ClusterDetail {
  id: number;
  label: string;
  articleCount: number;
  start: string;
  end: string;
  articles: Article[];
}

export interface JobStatus {
  jobId: string;
  status: "queued" | "running" | "done" | "failed";
  error?: string | null;
}