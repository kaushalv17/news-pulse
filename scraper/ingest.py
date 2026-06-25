import logging
from datetime import datetime, timezone

import feedparser
from bs4 import BeautifulSoup

from feeds import FEEDS
from db import url_to_hash

log = logging.getLogger("ingest")


def _parse_date(entry) -> datetime:
    for key in ("published_parsed", "updated_parsed"):
        t = entry.get(key)
        if t:
            return datetime(*t[:6], tzinfo=timezone.utc)
    return datetime.now(timezone.utc)


def _clean(text: str) -> str:
    if not text:
        return ""
    return BeautifulSoup(text, "html.parser").get_text(" ", strip=True)


def fetch_feed_entries():
    records = []
    for feed in FEEDS:
        try:
            parsed = feedparser.parse(feed["url"])
        except Exception as e:
            log.warning("Failed to parse feed %s: %s", feed["url"], e)
            continue
        for entry in parsed.entries:
            link = entry.get("link")
            title = entry.get("title")
            if not link or not title:
                continue
            summary = _clean(entry.get("summary") or entry.get("description") or "")
            records.append({
                "url": link,
                "url_hash": url_to_hash(link),
                "title": title.strip(),
                "summary": summary,
                "source": feed["source"],
                "published_at": _parse_date(entry),
            })
    log.info("Fetched %d entries across %d feeds", len(records), len(FEEDS))
    return records