from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from .database import Base
import uuid


class Topic(Base):
    __tablename__ = "topics"

    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, index=True)
    description = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    screenshots = relationship("Screenshot", back_populates="topic")


class Screenshot(Base):
    __tablename__ = "screenshots"

    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    topic_id = Column(String, ForeignKey("topics.id"))
    image_url = Column(String)
    timestamp = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # NEW FIELD for annotation layer (Fabric.js JSON)
    annotation_json = Column(Text, nullable=True)

    # relationships
    ocr_text = relationship("OCRText", back_populates="screenshot", uselist=False)
    topic = relationship("Topic", back_populates="screenshots")


class OCRText(Base):
    __tablename__ = "ocr_text"

    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    screenshot_id = Column(String, ForeignKey("screenshots.id"))
    raw_text = Column(Text)

    screenshot = relationship("Screenshot", back_populates="ocr_text")


from sqlalchemy import Column, Integer, Float
from sqlalchemy.types import JSON

class Passage(Base):
    __tablename__ = "passages"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    topic_id = Column(String, index=True)
    screenshot_id = Column(String, index=True)
    chunk_text = Column(Text)
    start_char = Column(Integer)
    end_char = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
