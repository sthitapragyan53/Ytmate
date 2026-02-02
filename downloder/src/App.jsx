import React, { useState } from "react";
import "./App.css";

function App() {
  // =========================
  // STATE VARIABLES
  // =========================

  // Stores YouTube URL entered by user
  const [url, setUrl] = useState("");

  // Stores format choice: "video" or "audio"
  const [format, setFormat] = useState("video");

  // Stores quality based on format
  const [quality, setQuality] = useState("1080p");

  // Tracks current download status
  // idle | downloading | completed | error
  const [status, setStatus] = useState("idle");

  // Stores download progress percentage
  const [progress, setProgress] = useState(0);

  // Stores backend task ID
  const [taskId, setTaskId] = useState(null);

  // =========================
  // START DOWNLOAD HANDLER
  // =========================
  const handleDownload = async () => {
    // Basic frontend validation
    if (!url.trim()) {
      alert("Please paste a valid YouTube link first!");
      return;
    }

    // Set UI state to downloading
    setStatus("downloading");
    setProgress(0);

    try {
      // Send POST request to backend
      const response = await fetch("http://127.0.0.1:8000/download", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: url,
          format: format,
          quality: quality,
        }),
      });

      // Parse backend response
      const data = await response.json();

      // Save task ID returned from backend
      setTaskId(data.task_id);

      // Start polling backend for progress
      pollProgress(data.task_id);
    } catch (error) {
      console.error("Download error:", error);
      setStatus("error");
    }
  };

  // =========================
  // PROGRESS POLLING FUNCTION
  // =========================
  const pollProgress = (taskId) => {
    // Poll backend every 500ms
    const interval = setInterval(async () => {
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/progress/${taskId}`,
        );

        const data = await response.json();

        // Update progress in UI
        setProgress(data.progress);

        // If backend says completed, stop polling
        if (data.status === "completed") {
          setStatus("completed");
          clearInterval(interval);
        }
      } catch (error) {
        console.error("Progress error:", error);
        setStatus("error");
        clearInterval(interval);
      }
    }, 500);
  };

  // =========================
  // UI (UNCHANGED)
  // =========================
  return (
    <div className="container">
      {/* Background decorative elements */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>

      <main className="glass-card">
        <header className="header">
          <div className="logo">
            Media<span>Mate</span>
          </div>
          <button className="btn-secondary">How it works</button>
        </header>

        <section className="hero-section">
          <h1 className="title">
            Download <span>Ytvideo</span> <br /> into localStorage
          </h1>

          {/* URL INPUT */}
          <div className="input-container">
            <input
              type="text"
              placeholder="Paste YouTube link here..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="url-input"
            />
          </div>

          {/* OPTIONS */}
          <div className="options-grid">
            <div className="option-group">
              <label>Format</label>
              <select
                value={format}
                onChange={(e) => {
                  const selectedFormat = e.target.value;
                  setFormat(selectedFormat);

                  // Ensure valid quality for selected format
                  if (selectedFormat === "audio") {
                    setQuality("320kbps");
                  } else {
                    setQuality("1080p");
                  }
                }}
              >
                <option value="video">Video (MP4)</option>
                <option value="audio">Music (MP3)</option>
              </select>
            </div>

            <div className="option-group">
              <label>Quality</label>
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value)}
              >
                {format === "video" && (
                  <>
                    <option value="4k">4K Ultra HD</option>
                    <option value="1080p">1080p Full HD</option>
                    <option value="720p">720p HD</option>
                  </>
                )}

                {format === "audio" && (
                  <option value="320kbps">320kbps (Audio)</option>
                )}
              </select>
            </div>
          </div>

          {/* DOWNLOAD BUTTON */}
          <button
            className="download-btn"
            onClick={handleDownload}
            disabled={!url || status === "downloading"}
          >
            {status === "downloading"
              ? `Downloading... ${progress}%`
              : "Start Download"}
          </button>

          {/* PROGRESS BAR */}
          {status === "downloading" && (
            <div className="progress-wrapper">
              <div
                className="progress-bar"
                style={{ width: `${progress}%` }}
              ></div>
              <span className="progress-text">{progress}%</span>
            </div>
          )}

          {/* STATUS MESSAGE */}
          {status === "completed" && (
            <p style={{ marginTop: "10px", color: "#4caf50" }}>
              Download completed successfully!
            </p>
          )}

          {status === "error" && (
            <p style={{ marginTop: "10px", color: "red" }}>
              Something went wrong. Please try again.
            </p>
          )}
        </section>

        <footer className="footer-links">
          <span>• Fast</span>
          <span>• Secure</span>
          <span>• High Quality</span>
          <span>• No Ads</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
