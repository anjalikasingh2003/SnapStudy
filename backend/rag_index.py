import os
import json
import numpy as np
import faiss
from sentence_transformers import SentenceTransformer

# ----------------------------
# CONFIG
# ----------------------------
EMBED_MODEL_NAME = "all-MiniLM-L6-v2"
EMBED_DIM = 384  # dimension of MiniLM embeddings

EMB_MODEL = SentenceTransformer(EMBED_MODEL_NAME)

BASE_DIR = os.path.dirname(__file__)
INDEX_DIR = os.path.join(BASE_DIR, "rag_store")
os.makedirs(INDEX_DIR, exist_ok=True)

INDEX_PATH = os.path.join(INDEX_DIR, "index.faiss")
META_PATH = os.path.join(INDEX_DIR, "metadata.json")


# ----------------------------
# LOAD / SAVE INDEX
# ----------------------------

def load_index():
    """Load FAISS index + metadata; create if missing."""
    if os.path.exists(INDEX_PATH):
        index = faiss.read_index(INDEX_PATH)
        with open(META_PATH, "r") as f:
            meta = json.load(f)
    else:
        index = faiss.IndexFlatIP(EMBED_DIM)  # cosine similarity (on normalized vectors)
        meta = {}

    return index, meta


def save_index(index, meta):
    faiss.write_index(index, INDEX_PATH)
    with open(META_PATH, "w") as f:
        json.dump(meta, f)


# ----------------------------
# EMBEDDINGS
# ----------------------------

def embed_texts(texts):
    """Embed using SentenceTransformer + normalize."""
    embs = EMB_MODEL.encode(texts, convert_to_numpy=True, show_progress_bar=False)

    # Normalize for cosine similarity
    norms = np.linalg.norm(embs, axis=1, keepdims=True)
    norms[norms == 0] = 1e-9
    embs = embs / norms

    return embs.astype("float32")


# ----------------------------
# TEXT CHUNKING
# ----------------------------

def chunk_text(text, chunk_size=250, overlap=50):
    """Simple whitespace chunking. Upgrade to token-based later."""
    words = text.split()
    chunks = []
    i = 0

    while i < len(words):
        chunk = words[i:i + chunk_size]
        chunks.append(" ".join(chunk))
        i += chunk_size - overlap

    return chunks


# ----------------------------
# INDEXING PIPELINE
# ----------------------------

def index_screenshot(topic_id, screenshot_id, ocr_text, db, Passage):
    """
    Called from your upload_screenshot router.
    Stores chunks in DB + FAISS index.
    """
    print("🔵 INDEXING STARTED")
    index, meta = load_index()

    chunks = chunk_text(ocr_text or "")
    if not chunks:
        return

    embeddings = embed_texts(chunks)

    start_index = index.ntotal
    index.add(embeddings)

    for i, chunk in enumerate(chunks):
        row_id = start_index + i

        # Create passage row in database
        p = Passage(
            topic_id=topic_id,
            screenshot_id=screenshot_id,
            chunk_text=chunk,
            start_char=0,
            end_char=len(chunk),
        )
        db.add(p)
        db.commit()
        db.refresh(p)

        # store lookup metadata (FAISS row -> passage ID)
        meta[str(row_id)] = {
            "passage_id": p.id,
            "topic_id": topic_id,
            "screenshot_id": screenshot_id,
        }

    save_index(index, meta)
