import os
import hashlib
from datetime import datetime, timezone
from contextlib import contextmanager

from sqlalchemy import (
    create_engine, Column, Integer, String, Text, DateTime, ForeignKey, Index
)
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not set")

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
Base = declarative_base()


class Cluster(Base):
    __tablename__ = "clusters"
    id = Column(Integer, primary_key=True)
    label = Column(Text, nullable=False)
    article_count = Column(Integer, default=0)
    start_time = Column(DateTime(timezone=True))
    end_time = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True),
                        default=lambda: datetime.now(timezone.utc))
    articles = relationship("Article", back_populates="cluster")


class Article(Base):
    __tablename__ = "articles"
    id = Column(Integer, primary_key=True)
    url = Column(Text, unique=True, nullable=False)
    url_hash = Column(String(40), unique=True, nullable=False)
    title = Column(Text, nullable=False)
    summary = Column(Text)
    body = Column(Text)
    source = Column(Text, nullable=False)
    published_at = Column(DateTime(timezone=True), nullable=False)
    cluster_id = Column(Integer, ForeignKey("clusters.id", ondelete="SET NULL"))
    created_at = Column(DateTime(timezone=True),
                        default=lambda: datetime.now(timezone.utc))
    cluster = relationship("Cluster", back_populates="articles")


class Job(Base):
    __tablename__ = "jobs"
    id = Column(String(36), primary_key=True)
    status = Column(String(16), nullable=False)
    started_at = Column(DateTime(timezone=True),
                        default=lambda: datetime.now(timezone.utc))
    finished_at = Column(DateTime(timezone=True))
    error = Column(Text)


Index("idx_articles_cluster", Article.cluster_id)
Index("idx_articles_published", Article.published_at)


def url_to_hash(url: str) -> str:
    return hashlib.sha1(url.encode("utf-8")).hexdigest()


def init_db():
    Base.metadata.create_all(engine)


@contextmanager
def session_scope():
    session = SessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()