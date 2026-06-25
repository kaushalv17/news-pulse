import { query } from "../db";

export async function listClusters() {
  return query(
    `SELECT id, label, article_count AS "articleCount",
            start_time AS "start", end_time AS "end"
     FROM clusters
     WHERE article_count > 0
     ORDER BY article_count DESC, start_time DESC`
  );
}

export async function getClusterById(id: number) {
  const clusters = await query(
    `SELECT id, label, article_count AS "articleCount",
            start_time AS "start", end_time AS "end"
     FROM clusters WHERE id = $1`,
    [id]
  );
  if (clusters.length === 0) return null;

  const articles = await query(
    `SELECT title, source, url, published_at AS "publishedAt"
     FROM articles WHERE cluster_id = $1
     ORDER BY published_at ASC`,
    [id]
  );
  return { ...clusters[0], articles };
}