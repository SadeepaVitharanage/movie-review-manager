import MovieCard from "./MovieCard";

function MovieGrid({
  movies,
  loading,
  error,
  onReload,
  onEdit,
  onReview,
  onDeleteRequest,
  onConfirmDelete,
  onCancelDelete,
  onStatusChange,
  onToggleFavorite,
  confirmingDeleteId,
  deletingId,
  onAddFirst,
}) {
  if (loading) {
    return (
      <div className="state-card">
        <div className="state-icon" aria-hidden="true">
          <span className="spinner" />
        </div>
        <h2>Loading movies</h2>
        <p>Fetching your collection.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-card">
        <div className="state-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="12" cy="12" r="8" />
            <path d="M12 7v5M12 15h.01" />
          </svg>
        </div>
        <h2>Could not load movies</h2>
        <p>{error}</p>
        <button type="button" className="btn-primary" onClick={onReload}>
          Try again
        </button>
      </div>
    );
  }

  if (!movies.length) {
    return (
      <div className="state-card">
        <div className="state-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M8 8h8M8 12h5" />
          </svg>
        </div>
        <h2>No movies yet</h2>
        <p>Add your first movie to start building your watchlist.</p>
        <button type="button" className="btn-primary" onClick={onAddFirst}>
          Add movie
        </button>
      </div>
    );
  }

  return (
    <section className="movie-grid" aria-label="Movies">
      {movies.map((movie, index) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          index={index}
          onEdit={onEdit}
          onReview={onReview}
          onDeleteRequest={onDeleteRequest}
          onConfirmDelete={onConfirmDelete}
          onCancelDelete={onCancelDelete}
          onStatusChange={onStatusChange}
          onToggleFavorite={onToggleFavorite}
          confirmDelete={confirmingDeleteId === movie.id}
          deleting={deletingId === movie.id}
        />
      ))}
    </section>
  );
}

export default MovieGrid;
