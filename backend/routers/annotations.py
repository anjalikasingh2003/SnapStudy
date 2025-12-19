# backend/routers/annotations.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Screenshot, OCRText
import json
import os

router = APIRouter(prefix="/annotations", tags=["Annotations"])

def normalize_image_url(raw: str) -> str:
    if not raw:
        return ""
    filename = os.path.basename(raw)
    return f"./uploads/{filename}"

@router.get("/{screenshot_id}")
def get_annotation_data(screenshot_id: str, db: Session = Depends(get_db)):
    ss = db.query(Screenshot).filter(Screenshot.id == screenshot_id).first()
    if not ss:
        raise HTTPException(status_code=404, detail="Screenshot not found")

    ocr = db.query(OCRText).filter(OCRText.screenshot_id == screenshot_id).first()

    return {
        "id": ss.id,
        # return normalized relative path
        "image_url": normalize_image_url(ss.image_url),
        "annotation_json": ss.annotation_json,
        "ocr_text": ocr.raw_text if ocr else "",
        "topic_id": ss.topic_id,
        "timestamp": ss.timestamp
    }

@router.post("/{screenshot_id}")
def save_annotation(screenshot_id: str, payload: dict, db: Session = Depends(get_db)):
    ss = db.query(Screenshot).filter(Screenshot.id == screenshot_id).first()

    if not ss:
        raise HTTPException(status_code=404, detail="Screenshot not found")

    ss.annotation_json = json.dumps(payload.get("annotation_json"))
    db.commit()

    return {"status": "saved", "screenshot_id": screenshot_id}
