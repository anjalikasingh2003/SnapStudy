from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.staticfiles import StaticFiles
from starlette.responses import Response

from .database import Base, engine
from .routers.topics import router as topics_router
from .routers.upload import router as upload_router
from .routers.annotations import router as annotation_router
from .routers.rag import router as rag_router


Base.metadata.create_all(bind=engine)

app = FastAPI()

# Global CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)

# ⛔ STATIC FILES DO NOT INHERIT CORS → We wrap it manually
class CORSStaticFiles(StaticFiles):
    async def get_response(self, path, scope):
        response: Response = await super().get_response(path, scope)
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "*"
        return response

# Mount uploads with proper CORS headers
import os

BASE_DIR = os.path.dirname(__file__)
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")

app.mount("/uploads", CORSStaticFiles(directory=UPLOAD_DIR), name="uploads")
# Routes
app.include_router(topics_router)
app.include_router(upload_router)
app.include_router(annotation_router)
# at bottom after other include_router lines:
app.include_router(rag_router)
@app.get("/")
def root():
    return {"message": "StudySnap backend running!"}
