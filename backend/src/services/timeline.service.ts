import { query } from "../db";

interface TimelineRow {
  id: number;
  label: string;
  start: string;
  end: string;
  articleCount: number;
  sources: string[];
}

export async function getTimeline() {
  const rows = await query<TimelineRow>(
    `SELECT c.id, c.label, c.start_time AS "start", c.end_time AS "end",
            c.article_count AS "articleCount",
            ARRAY_AGG(DISTINCT a.source) AS sources
     FROM clusters c
     JOIN articles a ON a.cluster_id = c.id
     WHERE c.article_count > 0
     GROUP BY c.id
     ORDER BY c.start_time ASC`
  );

  const max = rows.reduce((m, r) => Math.max(m, r.articleCount), 1);
  return rows.map((r) => ({
    ...r,
    intensity: Number((r.articleCount / max).toFixed(2)),
  }));
}