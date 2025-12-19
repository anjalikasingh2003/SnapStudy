from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
import base64, uuid, os
from PIL import Image
import io
import pytesseract

from ..database import get_db
from ..models import Screenshot, OCRText, Passage
from ..rag_index import index_screenshot   # ✅ ADD THIS

router = APIRouter(prefix="/upload_screenshot", tags=["Upload"])

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")

class ScreenshotIn(BaseModel):
    image_data_url: str
    topic_id: str
    timestamp: str

@router.post("/")
def upload_screenshot(payload: ScreenshotIn, db: Session = Depends(get_db)):

    # 1. Decode Base64
    header, data = payload.image_data_url.split(",", 1)
    img_data = base64.b64decode(data)

    # 2. Save image to backend/uploads/
    filename = f"{uuid.uuid4()}.png"
    file_path = os.path.join(UPLOAD_DIR, filename)

    image = Image.open(io.BytesIO(img_data))
    image.save(file_path)

    # 3. Database: create Screenshot entry
    ss = Screenshot(
        topic_id=payload.topic_id,
        image_url=file_path,      # stored as full local path
        timestamp=payload.timestamp
    )
    db.add(ss)
    db.commit()
    db.refresh(ss)

    # 4. OCR extraction
    try:
        text = pytesseract.image_to_string(image)
    except:
        text = ""

    # 5. Save OCR text in DB
    ocr = OCRText(
        screenshot_id=ss.id,
        raw_text=text
    )
    db.add(ocr)
    db.commit()

    # 6. ✅ **RAG Indexing**
    index_screenshot(
        topic_id=payload.topic_id,
        screenshot_id=ss.id,
        ocr_text=text,
        db=db,
        Passage=Passage
    )

    return {
        "status": "ok",
        "screenshot_id": ss.id,
        "ocr_text": text
    }
