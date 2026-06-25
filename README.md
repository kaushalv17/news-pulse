# 📰 News Pulse — Topic-Clustered News Timeline

News Pulse pulls live articles from major news RSS feeds (BBC, NPR, The Guardian), automatically groups related stories into **topic clusters**, and lays them out on an interactive, hand-drawn timeline. Instead of reading ten separate articles about the same event, you see one cluster.

## 🔗 Live Demo

| Service | URL |
| --- | --- |
| **Frontend (app)** | https://news-pulse-tau-seven.vercel.app |
| **REST API** | https://news-pulse-api.onrender.com |
| **Scraper service** | https://news-pulse-scraper.onrender.com |

> ⏱️ The API and scraper run on Render's free tier and sleep after ~15 minutes of inactivity. The first request may take ~50s to spin them back up.

## ✨ Features

- **Live RSS ingestion** from BBC, NPR, and The Guardian
- **Automatic topic clustering** with TF-IDF + cosine similarity (no manual tagging)
- **Interactive timeline** — each topic is a row with a time-positioned marker
- **Cluster drill-down** — click a topic to see every source article
- **Source filtering** — toggle BBC / Guardian / NPR
- **One-click refresh** — re-scrape and re-cluster on demand
- **Playful paper / origami UI** with hand-drawn fonts and subtle animations

## 🏗️ Architecture

~~~text
        RSS Feeds (BBC · NPR · The Guardian)
                      |  fetch + parse
                      v
   +---------------------------------------+
   |   Python Scraper Service (FastAPI)    |
   |   ingest -> extract -> TF-IDF cluster |
   +-------------------+-------------------+
                       |  writes
                       v
            +----------------------+
            |   Neon Postgres DB   |
            |  clusters | articles |
            +----------+-----------+
                       |  reads
                       v
   +---------------------------------------+
   |      Node / Express REST API          |
   |  /timeline | /clusters/:id | /ingest  |
   +-------------------+-------------------+
                       |  JSON over HTTP
                       v
   +---------------------------------------+
   |      Next.js Frontend (Vercel)        |
   |   timeline | drill-down | refresh     |
   +---------------------------------------+

Refresh flow:
  Frontend  --POST /ingest/trigger-->  Node API
  Node API  --------POST /run-------->  Python Scraper
  Frontend  --poll /ingest/status-->   Node API (until "done")
~~~

## 🔄 How it works (data flow)

1. **Ingest** — the scraper fetches RSS entries (title, summary, link, published date) from each feed and dedupes by a SHA-1 hash of the URL.
2. **Extract** — for each new article it pulls the full body text with `trafilatura` (capped per run for speed).
3. **Cluster** — it builds TF-IDF vectors over *title + summary*, computes pairwise cosine similarity, links any pair scoring >= **0.30**, and runs **connected-components** to form clusters. Each cluster's label is its top TF-IDF terms.
4. **Store** — clusters and articles are written to Neon Postgres.
5. **Serve** — the Node API reads from Postgres and exposes the timeline and cluster detail as JSON.
6. **Display** — the Next.js app renders the timeline. Hitting **Refresh** triggers a new ingest job (via the API -> scraper) and polls until it finishes, then reloads.

## 🧰 Tech stack

| Layer | Technologies |
| --- | --- |
| Scraper | Python, FastAPI, feedparser, trafilatura, scikit-learn, SciPy, SQLAlchemy |
| API | Node.js, Express, TypeScript, pg |
| Frontend | Next.js 14, React 18, Tailwind CSS |
| Database | PostgreSQL (Neon) |
| Hosting | Render (scraper + API), Vercel (frontend) |

## 📁 Project structure

~~~text
news-pulse/
├── scraper/            # Python FastAPI ingestion + clustering service
│   ├── main.py         # FastAPI app, /run + /status endpoints
│   ├── pipeline.py     # orchestrates ingest -> store -> recluster
│   ├── ingest.py       # RSS fetching + parsing
│   ├── extract.py      # full-article body extraction
│   ├── cluster.py      # TF-IDF + cosine + connected components
│   ├── db.py           # SQLAlchemy models + session
│   └── feeds.py        # RSS feed list
├── backend/            # Node/Express REST API (TypeScript)
│   └── src/
│       ├── routes/     # /clusters, /timeline, /ingest
│       ├── services/   # DB queries + scraper proxy
│       └── index.ts    # server entry
├── frontend/           # Next.js app
│   ├── app/            # pages, layout, global styles
│   ├── components/     # Timeline, ClusterDetail, SourceFilter, RefreshButton
│   └── lib/            # API client + types
└── README.md
~~~

## 🚀 Running locally

**Prerequisites:** Python 3.12+, Node 18+, and a PostgreSQL database (e.g. a free Neon project).

**1. Scraper**
~~~bash
cd scraper
python -m venv .venv
# Windows: .\.venv\Scripts\Activate.ps1   |   macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then set DATABASE_URL
uvicorn main:app --port 8000
~~~

**2. Backend API**
~~~bash
cd backend
npm install
cp .env.example .env        # set DATABASE_URL + PYTHON_SERVICE_URL=http://localhost:8000
npm run dev
~~~

**3. Frontend**
~~~bash
cd frontend
npm install
cp .env.example .env.local  # set NEXT_PUBLIC_API_URL=http://localhost:8080
npm run dev
~~~

Open http://localhost:3000 and click **Refresh data**.

### Environment variables

| Service | Variable | Example |
| --- | --- | --- |
| scraper | `DATABASE_URL` | `postgresql://user:pass@host/db?sslmode=require` |
| backend | `DATABASE_URL` | same as above |
| backend | `PYTHON_SERVICE_URL` | `http://localhost:8000` |
| backend | `CORS_ORIGIN` | `*` |
| frontend | `NEXT_PUBLIC_API_URL` | `http://localhost:8080` |

## 🔌 API reference

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | Health check |
| GET | `/timeline` | All clusters with time range, article count, sources, intensity |
| GET | `/clusters/:id` | A single cluster and its articles |
| POST | `/ingest/trigger` | Start a scrape + cluster job (returns `jobId`) |
| GET | `/ingest/status/:jobId` | Poll job status |

## ☁️ Deployment

- **Scraper & API** -> Render web services (root dirs `scraper` and `backend`).
- **Frontend** -> Vercel (root dir `frontend`).
- **Database** -> Neon Postgres (shared by the scraper and API).

## ⚠️ Limitations & future work

- Clustering is **purely lexical** (TF-IDF). Stories about the same event with different wording may not group. Swapping in **sentence embeddings** (e.g. `sentence-transformers`) would improve semantic grouping.
- Free-tier services **cold-start**; a small keep-alive ping or a paid tier removes the delay.
- Body extraction is capped per run for speed; a background queue would scale better.
- No authentication — it's a read-only public demo.

