import logging

import requests
import trafilatura
from bs4 import BeautifulSoup

log = logging.getLogger("extract")
HEADERS = {"User-Agent": "NewsPulseBot/1.0 (+https://example.com)"}


def extract_body(url: str) -> str:
    try:
        downloaded = trafilatura.fetch_url(url)
        if downloaded:
            text = trafilatura.extract(
                downloaded, include_comments=False, include_tables=False
            )
            if text:
                return text.strip()
        resp = requests.get(url, headers=HEADERS, timeout=10)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "html.parser")
        paragraphs = [p.get_text(" ", strip=True) for p in soup.find_all("p")]
        return "\n".join(paragraphs).strip()
    except Exception as e:
        log.warning("Body extraction failed for %s: %s", url, e)
        return ""