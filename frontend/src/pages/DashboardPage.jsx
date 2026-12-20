import { useEffect, useMemo, useState } from "react";
import StatCard from "../components/StatCard";
import DonutChart from "../components/DonutChart";
import BarChart from "../components/BarChart";
import { getStats } from "../api/movieApi";
import { getGenreCounts, getLatestWatched, getRatingCounts } from "../utils/movieStats";

function DashboardPage({ ctx }) {
  const { movies } = ctx;
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { document.title = "Statistics | Movie Watchlist"; }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getStats()
      .then((data) => { if (active) { setStats(data); setError(""); } })
      .catch((err) => { if (active) setError(err.message || "Could not load stats."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [movies]);

  const genreData = useMemo(() => getGenreCounts(movies).slice(0, 6), [movies]);
  const ratingData = useMemo(() => getRatingCounts(movies), [movies]);
  const latestWatched = useMemo(() => getLatestWatched(movies, 5), [movies]);

  const statusSegments = [
    { label: "Planned", value: stats?.plannedMovies || 0 },
    { label: "Watching", value: stats?.watchingMovies || 0 },
    { label: "Watched", value: stats?.watchedMovies || 0 },
  ];

  const total = stats?.totalMovies || 0;
  const watched = stats?.watchedMovies || 0;
  const progress = total > 0 ? Math.round((watched / total) * 100) : 0;

  return (
    <div className="page">
      <div className="page-header-row">
        <div>
          <p className="eyebrow">Insights</p>
          <h1 className="page-title">Statistics</h1>
          <p className="page-subtitle">Your collection and viewing activity.</p>
        </div>
      </div>

      {loading && <div className="state-card"><div className="state-icon"><span className="spinner" /></div><h2>Loading statistics</h2><p>Calculating your stats.</p></div>}
      {!loading && error && <div className="state-card"><h2>Could not load statistics</h2><p>{error}</p></div>}

      {!loading && !error && stats && (
        <>
          <div className="stats-strip stats-strip-wide">
            <StatCard label="Total movies" value={stats.totalMovies} />
            <StatCard label="Planned" value={stats.plannedMovies} />
            <StatCard label="Watching" value={stats.watchingMovies} />
            <StatCard label="Watched" value={stats.watchedMovies} />
            <StatCard label="Favorites" value={stats.favoriteMovies} />
            <StatCard label="Average rating" value={stats.averageRating} />
          </div>

          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Watch progress</h2>
              </div>
              <p className="progress-text">You watched {watched} of {total} movies.</p>
              <div className="progress-track" aria-label="Watch progress">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <p className="progress-percent">{progress}%</p>
            </section>

            <section className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Status</h2>
              </div>
              <DonutChart segments={statusSegments} />
            </section>

            <section className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Rating distribution</h2>
              </div>
              <BarChart items={ratingData} />
            </section>

            <section className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Top genres</h2>
              </div>
              {genreData.length ? <BarChart items={genreData} /> : <p className="section-empty">No genres yet.</p>}
            </section>
          </div>

          <section className="section-block">
            <div className="section-head">
              <h2 className="section-title">Latest watched</h2>
            </div>
            {latestWatched.length === 0 ? (
              <p className="section-empty">No watched movies yet.</p>
            ) : (
              <ul className="simple-list">
                {latestWatched.map((movie) => (
                  <li key={movie.id} className="simple-list-item">
                    <span className="list-title">{movie.title}</span>
                    <span className="list-meta">{movie.watchedDate ? new Date(movie.watchedDate).toLocaleDateString() : ""}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
