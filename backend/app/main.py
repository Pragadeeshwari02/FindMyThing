
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from app.config import APP_NAME
from app.database import initialize_database

from app.routes import detection, memory, search

app = FastAPI(
    title=APP_NAME,
    description="AI-powered Visual Memory and Object Retrieval",
    version="1.0.0"
)

BASE_DIR = Path(__file__).resolve().parents[2]
FRONTEND_DIR = BASE_DIR / "frontend"

print("PROJECT ROOT:", BASE_DIR)
print("FRONTEND PATH:", FRONTEND_DIR)
print("APP.JS EXISTS:", (FRONTEND_DIR / "app.js").exists())
print("CSS EXISTS:", (FRONTEND_DIR / "style.css").exists())


@app.on_event("startup")
def startup():
    initialize_database()


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "application": APP_NAME
    }


app.include_router(detection.router)
app.include_router(memory.router)
app.include_router(search.router)


app.mount(
    "/static",
    StaticFiles(directory=str(FRONTEND_DIR)),
    name="static"
)


@app.get("/")
def home():
    return FileResponse(FRONTEND_DIR / "index.html")
