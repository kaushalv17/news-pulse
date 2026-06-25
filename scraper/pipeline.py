import logging
from datetime import datetime, timezone

from sqlalchemy import select

from db import session_scope, Article, Cluster, Job, init_db
from ingest import fetch_feed_entries
from extract import extract_body
from cluster import cluster_articles

log = logging.getLogger("pipeline")
MAX_BODY_FETCH = 60


def _store_new_articles(records):
    inserted = 0
    with session_scope() as s:
        existing = {row[0] for row in s.execute(select(Article.url_hash)).all()}
        seen = set(existing)
        new_records = []
        for r in records:
            if r["url_hash"] in seen:
                continue
            seen.add(r["url_hash"])
            new_records.append(r)
        for i, r in enumerate(new_records):
            body = extract_body(r["url"]) if i < MAX_BODY_FETCH else ""
            s.add(Article(
                url=r["url"], url_hash=r["url_hash"], title=r["title"],
                summary=r["summary"], body=body, source=r["source"],
                published_at=r["published_at"],
            ))
            inserted += 1
    log.info("Inserted %d new articles", inserted)
    return inserted


def _recluster_all():
    with session_scope() as s:
        articles = s.execute(select(Article)).scalars().all()
        if not articles:
            return 0
        payload = [{"id": a.id, "title": a.title, "summary": a.summary}
                   for a in articles]
        clusters = cluster_articles(payload)

        s.query(Article).update({Article.cluster_id: None})
        s.query(Cluster).delete()
        s.flush()

        for c in clusters:
            members = [articles[i] for i in c["members"]]
            times = [m.published_at for m in members]
            cluster = Cluster(
                label=c["label"], article_count=len(members),
                start_time=min(times), end_time=max(times),
            )
            s.add(cluster)
            s.flush()
            for m in members:
                m.cluster_id = cluster.id
        return len(clusters)


def run_pipeline(job_id: str):
    init_db()
    with session_scope() as s:
        job = s.get(Job, job_id)
        if job:
            job.status = "running"
    try:
        records = fetch_feed_entries()
        _store_new_articles(records)
        _recluster_all()
        with session_scope() as s:
            job = s.get(Job, job_id)
            if job:
                job.status = "done"
                job.finished_at = datetime.now(timezone.utc)
    except Exception as e:
        log.exception("Pipeline failed")
        with session_scope() as s:
            job = s.get(Job, job_id)
            if job:
                job.status = "failed"
                job.finished_at = datetime.now(timezone.utc)
                job.error = str(e)
        raise
