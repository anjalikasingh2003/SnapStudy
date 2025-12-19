

# backend/routers/rag.py
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..rag_index import load_index, embed_texts
from ..models import Passage
import google.generativeai as genai
import os

router = APIRouter(prefix="/rag", tags=["RAG"])

# ------------------------------
# 1. Load Gemini API key safely
# ------------------------------
GOOGLE_API_KEY = "AIzaSyDfehCUQo9-8MmBmna0snlPMARPW5hpWvE"

if not GOOGLE_API_KEY or GOOGLE_API_KEY == "YOUR_KEY_HERE":
    print("⚠️ WARNING: GOOGLE_API_KEY is not set.")

genai.configure(api_key=GOOGLE_API_KEY)



@router.post("/query")
def rag_query(data: dict, db: Session = Depends(get_db)):
    """
    POST /rag/query
    body = { "topic_id": "...", "q": "..." }
    """

    # ---------------------------
    # Extract input
    # ---------------------------
    topic_id = data.get("topic_id")
    q = data.get("q")

    if not topic_id or not q:
        raise HTTPException(status_code=400, detail="topic_id and q are required.")

    # ---------------------------
    # Load FAISS + metadata
    # ---------------------------
    index, meta = load_index()

    if index.ntotal == 0:
        return {"answer": "No indexed notes found yet for RAG."}

    # ---------------------------
    # Embed question
    # ---------------------------
    q_emb = embed_texts([q])

    # ---------------------------
    # FAISS search
    # ---------------------------
    k = 5
    distances, indices = index.search(q_emb, k)

    retrieved_chunks = []

    for idx in indices[0]:
        key = str(idx)

        if key not in meta:
            continue

        row = meta[key]

        # Only return chunks for this topic
        if row["topic_id"] != topic_id:
            continue

        passage = db.query(Passage).filter(Passage.id == row["passage_id"]).first()

        if passage:
            retrieved_chunks.append(passage.chunk_text)

    if not retrieved_chunks:
        return {"answer": "No relevant notes found for this topic."}

    # ---------------------------
    # Build prompt
    # ---------------------------
    context = "\n\n".join(retrieved_chunks)

    prompt = f"""
    You are an AI that uses ONLY the text from the NOTES below.
    Your response MUST be beautifully formatted, even if the NOTES are messy.

    Formatting requirements:
    - Use **bold section titles**
    - Use bullet points with spacing
    - Break every major idea into separate paragraphs
    - Add line breaks after each bullet item
    - NEVER output a big wall of text
    - If notes are messy, reorganize them cleanly (still using only provided text)

    ### NOTES:
    {context}

    ### USER REQUEST:
    {q}

    ### RESPONSE (clean, spaced, readable, based ONLY on NOTES):
    """

    # ---------------------------
    # Gemini Call
    # ---------------------------
    model = genai.GenerativeModel("gemini-2.5-flash")
    result = model.generate_content(prompt)

    if hasattr(result, "text"):
        answer = result.text
    else:
        answer = "".join([c.text for c in result.candidates[0].content.parts])

    return {
        "chunks_used": retrieved_chunks,
        "answer": answer.strip()
    }
