import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StarRating from "./StarRating";

const STATUS_OPTIONS = [
  { value: "PLANNED", label: "Planned" },
  { value: "WATCHING", label: "Watching" },
  { value: "WATCHED", label: "Watched" },
];

function MovieCard({
  movie,
  index,
  onEdit,
  onDeleteRequest,
  onReview,
  onStatusChange,
  onToggleFavorite,
  confirmDelete,
  onConfirmDelete,
  onCancelDelete,
  deleting,
}) {
  const [posterBroken, setPosterBroken] = useState(false);

  useEffect(() => {
    setPosterBroken(false);
  }, [movie.posterUrl]);

  const showPoster = movie.posterUrl && !posterBroken;

  return (
    <article
      className={`movie-card ${deleting ? "is-deleting" : ""}`}
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      <div className="movie-poster-wrap">
        <Link to={`/movies/${movie.id}`} className="movie-poster-link" aria-label={`Open ${movie.title} details`}>
          {showPoster ? (
            <img
              className="movie-poster"
              src={movie.posterUrl}
              alt={`${movie.title} poster`}
              onError={() => setPosterBroken(true)}
              loading="lazy"
            />
          ) : (
            <div className="movie-poster-placeholder">
              <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M8 4v16M16 4v16M3 9h5M16 9h5M3 15h5M16 15h5" />
              </svg>
              <span className="poster-text">No poster</span>
            </div>
          )}
        </Link>

        <button
          type="button"
          className={`fav-btn ${movie.isFavorite ? "is-favorite" : ""}`}
          onClick={() => onToggleFavorite(movie)}
          aria-label={movie.isFavorite ? "Remove from favorites" : "Add to favorites"}
          title={movie.isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M12 20.5l-1.45-1.32C5.4 14.36 2 11.28 2 7.5 2 4.42 4.42 2 7.5 2c1.74 0 3.41.81 4.5 2.09C13.09 2.81 14.76 2 16.5 2 19.58 2 22 4.42 22 7.5c0 3.78-3.4 6.86-8.55 11.68L12 20.5z"
              fill={movie.isFavorite ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
        </button>
      </div>

      <div className="movie-card-body">
        <div className="movie-card-top">
          <div>
            <h3 className="movie-title"><Link to={`/movies/${movie.id}`} className="movie-title-link">{movie.title}</Link></h3>
            <p className="movie-meta">
              <span>{movie.releaseYear || "Year not set"}</span>
              {movie.genre ? <span className="genre-tag">{movie.genre}</span> : null}
            </p>
          </div>
        </div>

        <p className="movie-description">
          {movie.description || "No description."}
        </p>
        {(movie.director || movie.duration) && (
          <p className="movie-meta movie-meta-secondary">
            {movie.director ? <span>Dir. {movie.director}</span> : null}
            {movie.duration ? <span>{movie.duration}</span> : null}
          </p>
        )}

        <div className="movie-status-row">
          <label className="status-label" htmlFor={`status-${movie.id}`}>
            Status
          </label>
          <select
            id={`status-${movie.id}`}
            className="status-select"
            value={movie.status}
            onChange={(e) => onStatusChange(movie, e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="movie-rating">
          <StarRating value={movie.rating} readOnly size="sm" />
        </div>

        <div className="movie-review-preview">
          <span className="review-label">Review</span>
          <p>{movie.review ? movie.review : "No review yet."}</p>
        </div>

        <div className="movie-actions">
          <button type="button" className="btn-secondary btn-small" onClick={() => onEdit(movie)}>
            Edit
          </button>
          <button type="button" className="btn-secondary btn-small" onClick={() => onReview(movie)}>
            Review
          </button>
          <button
            type="button"
            className="btn-secondary btn-small btn-danger"
            onClick={() => onDeleteRequest(movie)}
          >
            Delete
          </button>
        </div>

        {confirmDelete && (
          <div className="delete-confirm">
            <p>Delete this movie?</p>
            <div className="delete-confirm-actions">
              <button
                type="button"
                className="btn-primary btn-small"
                onClick={() => onConfirmDelete(movie)}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
              <button type="button" className="btn-secondary btn-small" onClick={onCancelDelete}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default MovieCard;
