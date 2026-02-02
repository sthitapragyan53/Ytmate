from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal

import downloader

# =========================
# FASTAPI APP
# =========================
app = FastAPI(title="VidOwLod API")


# =========================
# CORS CONFIGURATION
# =========================
# This allows React (localhost:5173) to call FastAPI (localhost:8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# REQUEST MODEL
# =========================
class DownloadRequest(BaseModel):
    url: str
    format: Literal["video", "audio"]
    quality: str


# =========================
# HEALTH CHECK
# =========================
@app.get("/health")
def health():
    return {"status": "ok"}


# =========================
# START DOWNLOAD
# =========================
@app.post("/download")
def start_download(
    data: DownloadRequest,
    background_tasks: BackgroundTasks
):
    # Basic validation
    if not data.url.startswith("http"):
        raise HTTPException(status_code=400, detail="Invalid URL")

    if data.format == "audio" and data.quality != "320kbps":
        raise HTTPException(status_code=400, detail="Invalid quality for audio")

    # Create task
    task_id = downloader.create_task()

    # 🔥 REAL DOWNLOAD LOGIC (yt-dlp)
    background_tasks.add_task(
        downloader.download_video,
        task_id,
        data.url,
        data.format,
        data.quality
    )

    return {
        "status": "started",
        "task_id": task_id,
        "message": "Download started"
    }


# =========================
# PROGRESS ENDPOINT
# =========================
@app.get("/progress/{task_id}")
def progress(task_id: str):
    task = downloader.get_task(task_id)

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    return task
