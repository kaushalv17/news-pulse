import logging

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components

log = logging.getLogger("cluster")

SIMILARITY_THRESHOLD = 0.30


def _build_corpus(articles):
    return [f"{a['title']} {a.get('summary') or ''}" for a in articles]


def cluster_articles(articles):
    n = len(articles)
    if n == 0:
        return []

    corpus = _build_corpus(articles)
    vectorizer = TfidfVectorizer(
        stop_words="english", ngram_range=(1, 2), max_df=0.8, min_df=1
    )
    tfidf = vectorizer.fit_transform(corpus)

    sim = cosine_similarity(tfidf)
    adj = (sim >= SIMILARITY_THRESHOLD).astype(int)
    np.fill_diagonal(adj, 1)
    n_components, labels = connected_components(csr_matrix(adj), directed=False)

    terms = np.array(vectorizer.get_feature_names_out())
    clusters = []
    for comp in range(n_components):
        member_idx = [i for i in range(n) if labels[i] == comp]
        clusters.append({
            "label": _label_from_tfidf(tfidf, member_idx, terms),
            "members": member_idx,
        })
    log.info("Built %d clusters from %d articles", len(clusters), n)
    return clusters


def _label_from_tfidf(tfidf, member_idx, terms, top_k=3):
    sub = tfidf[member_idx]
    mean_scores = np.asarray(sub.mean(axis=0)).ravel()
    top = mean_scores.argsort()[::-1][:top_k]
    words = [terms[i] for i in top if mean_scores[i] > 0]
    return " ".join(words) if words else "misc"