import { useEffect, useRef, useState } from "react";

const VOLUME_KEY = "mw-music-volume";

function MusicPlayer() {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem(VOLUME_KEY);
    const parsed = saved === null ? 0.3 : Number(saved);
    return Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : 0.3;
  });
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    localStorage.setItem(VOLUME_KEY, String(volume));
  }, [volume]);

  const handleTogglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    try {
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      setIsPlaying(false);
      console.warn("Music could not start:", error);
    }
  };

  return (
    <div className="music-player">
      <audio ref={audioRef} src="/music/bg-music.mp3" loop preload="none" />
      {showControls && (
        <div className="music-panel">
          <label className="music-label" htmlFor="music-volume">Volume</label>
          <input
            id="music-volume"
            className="music-volume"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Music volume"
          />
          <p className="music-note">{isPlaying ? "Playing" : "Paused"}</p>
        </div>
      )}
      <div className="music-actions">
        <button
          type="button"
          className="icon-btn music-btn"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? "Pause background music" : "Play background music"}
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <rect x="6" y="5" width="3" height="14" rx="1" />
              <rect x="13" y="5" width="3" height="14" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l10-6.5L8 5.5z" />
            </svg>
          )}
        </button>
        <button
          type="button"
          className="icon-btn music-btn"
          onClick={() => setShowControls((v) => !v)}
          aria-label="Volume controls"
          title="Volume"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M4 9v6h3l4 4V5L7 9H4z" />
            <path d="M15 9a3 3 0 010 6M18 7a6 6 0 010 10" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default MusicPlayer;
