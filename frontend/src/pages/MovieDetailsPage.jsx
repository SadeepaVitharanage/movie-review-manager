import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getMovie } from "../api/movieApi";
import StarRating from "../components/StarRating";

function MovieDetailsPage({ ctx }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { openEditForm, openReview, onDeleteRequest } = ctx;
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [broken, setBroken] = useState(false);

  useEffect(() => { document.title = "Movie Details | Movie Watchlist"; }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getMovie(id)
      .then((data) => { if (active) { setMovie(data); setError(""); } })
      .catch((err) => { if (active) setError(err.message || "Could not load movie."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="page"><div className="state-card"><div className="state-icon"><span className="spinner" /></div><h2>Loading movie</h2></div></div>;
  if (error || !movie) return <div className="page"><div className="state-card"><h2>Could not load movie</h2><p>{error || "Movie not found."}</p><Link to="/movies" className="btn-primary">Back to movies</Link></div></div>;

  const poster = movie.posterUrl && !broken;

  return (
    <div className="page">
      <div className="page-header-row">
        <div>
          <p className="eyebrow">Movie details</p>
          <h1 className="page-title">{movie.title}</h1>
          <p className="page-subtitle">{[movie.releaseYear, movie.genre, movie.duration].filter(Boolean).join(" / ") || "No details"}</p>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn-secondary" onClick={() => openEditForm(movie)}>Edit</button>
          <button type="button" className="btn-secondary" onClick={() => openReview(movie)}>Review</button>
          <button type="button" className="btn-secondary btn-danger" onClick={() => { onDeleteRequest(movie); navigate("/movies"); }}>Delete</button>
        </div>
      </div>

      <div className="details-layout">
        <div className="details-poster panel">
          {poster ? (
            <img className="details-poster-img" src={movie.posterUrl} alt={`${movie.title} poster`} onError={() => setBroken(true)} />
          ) : (
            <div className="details-poster-placeholder">
              <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M8 4v16M16 4v16M3 9h5M16 9h5M3 15h5M16 15h5" />
              </svg>
              <span>No poster</span>
            </div>
          )}
        </div>
        <div className="panel details-info">
          <div className="details-grid">
            <div><p className="detail-label">Status</p><p className="detail-value">{movie.status}</p></div>
            <div><p className="detail-label">Director</p><p className="detail-value">{movie.director || "Not set"}</p></div>
            <div><p className="detail-label">Year</p><p className="detail-value">{movie.releaseYear || "Not set"}</p></div>
            <div><p className="detail-label">Duration</p><p className="detail-value">{movie.duration || "Not set"}</p></div>
            <div><p className="detail-label">Genre</p><p className="detail-value">{movie.genre || "Not set"}</p></div>
            <div><p className="detail-label">Favorite</p><p className="detail-value">{movie.isFavorite ? "Yes" : "No"}</p></div>
            <div><p className="detail-label">Added</p><p className="detail-value">{movie.addedDate ? new Date(movie.addedDate).toLocaleDateString() : "-"}</p></div>
            <div><p className="detail-label">Watched date</p><p className="detail-value">{movie.watchedDate ? new Date(movie.watchedDate).toLocaleDateString() : "-"}</p></div>
          </div>
          <div className="details-block">
            <p className="detail-label">Rating</p>
            <StarRating value={movie.rating} readOnly />
          </div>
          <div className="details-block">
            <p className="detail-label">Description</p>
            <p className="detail-value detail-text">{movie.description || "No description."}</p>
          </div>
          <div className="details-block">
            <p className="detail-label">Review</p>
            <p className="detail-value detail-text">{movie.review || "No review yet."}</p>
          </div>
          <div className="hero-actions">
            <Link to="/movies" className="btn-secondary">Back to movies</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MovieDetailsPage;
