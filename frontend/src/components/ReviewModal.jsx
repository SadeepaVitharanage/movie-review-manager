import { useEffect, useState } from "react";
import StarRating from "./StarRating";

function ReviewModal({ movie, onClose, onSave, saving }) {
  const [rating, setRating] = useState(movie?.rating ?? null);
  const [review, setReview] = useState(movie?.review ?? "");
  const [error, setError] = useState("");

  useEffect(() => {
    setRating(movie?.rating ?? null);
    setReview(movie?.review ?? "");
    setError("");
  }, [movie]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (review.length > 1000) {
      setError("Review is too long (max 1000 characters).");
      return;
    }
    try {
      await onSave(movie.id, rating, review.trim());
    } catch (err) {
      setError(err.message || "Could not save review.");
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Rate and review movie"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <p className="modal-eyebrow">Review</p>
            <h2 className="modal-title">Rate and review</h2>
            <p className="modal-movie-name">{movie?.title}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M7 7l10 10M17 7 7 17" />
            </svg>
          </button>
        </div>

        <form className="movie-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <span>Rating (1-10)</span>
            <StarRating value={rating} onChange={setRating} />
          </div>

          <label className="form-field">
            <span>Review</span>
            <textarea
              className="input input-textarea"
              value={review}
              onChange={(event) => setReview(event.target.value)}
              placeholder="Write your review..."
              rows={5}
              maxLength={1000}
            />
            <span className="char-counter">{review.length}/1000</span>
          </label>

          {error && <div className="form-submit-error">{error}</div>}

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save review"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReviewModal;
