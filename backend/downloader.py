import uuid
import os
from yt_dlp import YoutubeDL

tasks = {}


def create_task():
    task_id = str(uuid.uuid4())
    tasks[task_id] = {
        "status": "started",
        "progress": 0
    }
    return task_id


def get_task(task_id):
    return tasks.get(task_id)


def download_video(task_id, url, format, quality):

    def progress_hook(d):
        if d['status'] == 'downloading':
            downloaded = d.get('downloaded_bytes', 0)
            total = d.get('total_bytes') or d.get('total_bytes_estimate', 1)

            percent = int((downloaded / total) * 100)
            tasks[task_id]['status'] = 'downloading'
            tasks[task_id]['progress'] = percent

        elif d['status'] == 'finished':
            tasks[task_id]['status'] = 'completed'
            tasks[task_id]['progress'] = 100

    # ✅ USER DOWNLOADS FOLDER
    downloads_dir = os.path.join(os.path.expanduser("~"), "Downloads")

    # Ensure folder exists
    os.makedirs(downloads_dir, exist_ok=True)

    # File naming template
    output_path = os.path.join(downloads_dir, "%(title)s.%(ext)s")

    ydl_opts = {
        'outtmpl': output_path,
        'progress_hooks': [progress_hook],
    }

    if format == "audio":
        ydl_opts.update({
            'format': 'bestaudio',
            'postprocessors': [{
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'mp3',
                'preferredquality': '320',
            }],
        })
    else:
        if quality == "4k":
            ydl_opts['format'] = 'bestvideo+bestaudio/best'
        elif quality == "1080p":
            ydl_opts['format'] = 'bestvideo[height<=1080]+bestaudio/best'
        elif quality == "720p":
            ydl_opts['format'] = 'bestvideo[height<=720]+bestaudio/best'

    try:
        with YoutubeDL(ydl_opts) as ydl:
            ydl.download([url])

    except Exception as e:
        tasks[task_id]['status'] = 'error'
        tasks[task_id]['error'] = str(e)
