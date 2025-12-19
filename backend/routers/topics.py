# backend/routers/topics.py
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from ..models import Topic, Screenshot, OCRText
from ..database import get_db
import os

router = APIRouter(prefix="/topics", tags=["Topics"])

class TopicIn(BaseModel):
    name: str
    description: str | None = None

def normalize_image_url(raw: str) -> str:
    """
    Normalize stored image path to the relative form used by frontend:
    './uploads/<filename>'
    """
    if not raw:
        return ""
    # Extract basename (filename.png) and store as ./uploads/<basename>
    filename = os.path.basename(raw)
    return f"./uploads/{filename}"

@router.post("/")
def create_topic(payload: TopicIn, db: Session = Depends(get_db)):
    topic = Topic(name=payload.name, description=payload.description)
    db.add(topic)
    db.commit()
    db.refresh(topic)
    return topic

@router.get("/")
def list_topics(db: Session = Depends(get_db)):
    return db.query(Topic).order_by(Topic.created_at.desc()).all()

@router.get("/{topic_id}/screenshots")
def get_screenshots(topic_id: str, db: Session = Depends(get_db)):
    # Check if topic exists (optional)
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    screenshots = db.query(Screenshot).filter(Screenshot.topic_id == topic_id).all()

    result = []
    for s in screenshots:
        ocr = db.query(OCRText).filter(OCRText.screenshot_id == s.id).first()
        result.append({
            "id": s.id,
            # normalize here
            "image_url": normalize_image_url(s.image_url),
            "timestamp": s.timestamp,
            "ocr_text": ocr.raw_text if ocr else ""
        })

    return result
