import logging
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from db import session_scope, init_db, Job
from pipeline import run_pipeline

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="News Pulse Pipeline", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware, allow_origins=["*"],
    allow_methods=["*"], allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/run")
def run(background_tasks: BackgroundTasks):
    job_id = str(uuid.uuid4())
    with session_scope() as s:
        s.add(Job(id=job_id, status="queued"))
    background_tasks.add_task(run_pipeline, job_id)
    return {"jobId": job_id}


@app.get("/status/{job_id}")
def status(job_id: str):
    with session_scope() as s:
        job = s.get(Job, job_id)
        if not job:
            raise HTTPException(status_code=404, detail="job not found")
        return {
            "jobId": job.id,
            "status": job.status,
            "startedAt": job.started_at.isoformat() if job.started_at else None,
            "finishedAt": job.finished_at.isoformat() if job.finished_at else None,
            "error": job.error,
        }