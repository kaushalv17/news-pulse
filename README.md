# News Pulse - Topic-Clustered News Timeline

Pulls live articles from BBC, NPR, and The Guardian RSS feeds, groups related
articles into topic clusters, and shows them on an interactive timeline.

Architecture:
- scraper/  : Python FastAPI service - RSS ingest + extraction + TF-IDF/cosine clustering. Writes to Postgres.
- backend/  : Node/Express REST API - serves /clusters, /timeline, proxies ingest. Reads from Postgres.
- frontend/ : Next.js timeline UI.
- DB        : Neon Postgres (shared).

Topic grouping: TF-IDF over (title + summary) -> cosine similarity -> link any
pair >= 0.30 -> connected components = clusters. Labels = top TF-IDF terms.
Limitation: purely lexical; sentence embeddings would improve it.