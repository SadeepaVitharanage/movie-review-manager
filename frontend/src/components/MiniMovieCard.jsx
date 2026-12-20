import { useState } from "react";

function MiniMovieCard({ movie }) {
  const [broken, setBroken] = useState(false);
  const showPoster = movie.posterUrl && !broken;
  return (
    <article className="mini-movie-card">
      <div className="mini-poster-wrap">
        {showPoster ? (
          <img className="mini-poster" src={movie.posterUrl} alt={`${movie.title} poster`} loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <div className="mini-poster-placeholder" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M8 4v16M16 4v16M3 9h5M16 9h5M3 15h5M16 15h5" />
            </svg>
          </div>
        )}
      </div>
      <div className="mini-movie-body">
        <h3 className="mini-movie-title">{movie.title}</h3>
        <p className="mini-movie-meta">{movie.genre || movie.status}</p>
      </div>
    </article>
  );
}

export default MiniMovieCard;
