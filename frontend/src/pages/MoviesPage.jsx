import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import MovieGrid from "../components/MovieGrid";
import SearchFilterBar from "../components/SearchFilterBar";

const EMPTY = { title: "", genre: "", year: "", status: "", rating: "", favorite: "" };

function MoviesPage({ ctx, preset = {} }) {
  const [searchParams] = useSearchParams();
  const view = preset.view || searchParams.get("view") || "all";
  useEffect(() => { document.title = "Movies | Movie Watchlist"; }, []);
  const {
    movies, loading, error, reload,
    openAddForm, openEditForm, openReview,
    onDeleteRequest, onConfirmDelete, onCancelDelete,
    onStatusChange, onToggleFavorite,
    confirmingDeleteId, deletingId,
  } = ctx;

  const [filters, setFilters] = useState(EMPTY);

  const base = useMemo(() => {
    if (view === "watchlist") return movies.filter((m) => m.status === "PLANNED" || m.status === "WATCHING");
    if (view === "watched") return movies.filter((m) => m.status === "WATCHED");
    if (view === "favorites") return movies.filter((m) => m.isFavorite);
    return movies;
  }, [movies, view]);

  const filtered = useMemo(() => {
    return base.filter((m) => {
      if (filters.title && !(m.title || "").toLowerCase().includes(filters.title.trim().toLowerCase())) return false;
      if (filters.genre && !(m.genre || "").toLowerCase().includes(filters.genre.trim().toLowerCase())) return false;
      if (filters.year && String(m.releaseYear ?? "") !== String(filters.year)) return false;
      if (filters.status && m.status !== filters.status) return false;
      if (filters.rating && String(m.rating ?? "") !== String(filters.rating)) return false;
      if (filters.favorite === "true" && !m.isFavorite) return false;
      if (filters.favorite === "false" && m.isFavorite) return false;
      return true;
    });
  }, [base, filters]);

  const title = view === "watchlist" ? "Watchlist" : view === "watched" ? "Watched" : view === "favorites" ? "Favorites" : "All Movies";
  const subtitle = view === "watchlist" ? "Movies you plan to watch or are watching." : view === "watched" ? "Movies you have completed." : view === "favorites" ? "Your favorite picks." : "Manage your collection.";

  return (
    <div className="page">
      <div className="page-header-row">
        <div>
          <p className="eyebrow">Collection</p>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>
        <button type="button" className="btn-primary" onClick={openAddForm}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add movie
        </button>
      </div>

      <SearchFilterBar filters={filters} onChange={setFilters} onReset={() => setFilters(EMPTY)} />
      <p className="results-count">{filtered.length} {filtered.length === 1 ? "movie" : "movies"}</p>

      <MovieGrid
        movies={filtered}
        loading={loading}
        error={error}
        onReload={reload}
        onEdit={openEditForm}
        onReview={openReview}
        onDeleteRequest={onDeleteRequest}
        onConfirmDelete={onConfirmDelete}
        onCancelDelete={onCancelDelete}
        onStatusChange={onStatusChange}
        onToggleFavorite={onToggleFavorite}
        confirmingDeleteId={confirmingDeleteId}
        deletingId={deletingId}
        onAddFirst={openAddForm}
      />
    </div>
  );
}

export default MoviesPage;
