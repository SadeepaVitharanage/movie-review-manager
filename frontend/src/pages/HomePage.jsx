import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import HeroBanner from "../components/HeroBanner";
import MovieRow from "../components/MovieRow";
import StatCard from "../components/StatCard";
import { getStats } from "../api/movieApi";
import { getByStatus, getFavorites, getRecentMovies } from "../utils/movieStats";

const QUOTES = [
  "A good movie is a good story, well told.",
  "The best stories stay with you after the credits.",
  "Every movie is a new place to visit.",
  "Watch less, notice more.",
  "A watchlist is a promise to future you.",
  "Great films make ordinary evenings memorable.",
  "One more movie, one more perspective.",
];

function pickDailyQuote() {
  const day = Math.floor(Date.now() / 86400000);
  return QUOTES[day % QUOTES.length];
}

function HomePage({ ctx }) {
  const { movies, loading, error, reload, profile, openAddForm } = ctx;
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState("");
  const [surprise, setSurprise] = useState(null);
  const [picking, setPicking] = useState(false);

  useEffect(() => { document.title = "Dashboard | Movie Watchlist"; }, []);

  useEffect(() => {
    let active = true;
    getStats()
      .then((data) => { if (active) { setStats(data); setStatsError(""); } })
      .catch((err) => { if (active) setStatsError(err.message || "Could not load stats."); });
    return () => { active = false; };
  }, [movies]);

  const watching = useMemo(() => getByStatus(movies, "WATCHING"), [movies]);
  const favorites = useMemo(() => getFavorites(movies).slice(0, 6), [movies]);
  const recent = useMemo(() => getRecentMovies(movies, 4), [movies]);
  const quote = useMemo(() => pickDailyQuote(), []);

  const handleSurprise = () => {
    const planned = getByStatus(movies, "PLANNED");
    if (planned.length === 0) {
      setSurprise({ none: true });
      return;
    }
    setPicking(true);
    setSurprise(null);
    window.setTimeout(() => {
      const pick = planned[Math.floor(Math.random() * planned.length)];
      setSurprise({ movie: pick });
      setPicking(false);
    }, 700);
  };

  return (
    <div className="page">
      <HeroBanner
        name={profile.displayName || "Guest"}
        onBrowse={() => navigate("/movies")}
        onAdd={openAddForm}
      />

      <section className="section-block">
        <div className="section-head">
          <h2 className="section-title">Overview</h2>
        </div>
        {statsError ? <p className="section-empty">{statsError}</p> : null}
        <div className="stats-strip">
          <StatCard label="Total movies" value={stats ? stats.totalMovies : 0} />
          <StatCard label="Planned" value={stats ? stats.plannedMovies : 0} />
          <StatCard label="Watching" value={stats ? stats.watchingMovies : 0} />
          <StatCard label="Watched" value={stats ? stats.watchedMovies : 0} />
          <StatCard label="Favorites" value={stats ? stats.favoriteMovies : 0} />
          <StatCard label="Average rating" value={stats ? stats.averageRating : 0} />
        </div>
      </section>

      {loading && <div className="state-card"><div className="state-icon"><span className="spinner" /></div><h2>Loading movies</h2><p>Fetching your collection.</p></div>}
      {!loading && error && (
        <div className="state-card">
          <h2>Could not load movies</h2>
          <p>{error}</p>
          <button type="button" className="btn-primary" onClick={reload}>Try again</button>
        </div>
      )}

      {!loading && !error && (
        <>
          <MovieRow title="Continue watching" movies={watching} emptyMessage="Nothing in progress. Start a movie tonight." />
          <MovieRow title="Favorites" movies={favorites} emptyMessage="No favorites yet. Mark a movie with the heart icon." />
          <MovieRow title="Recently added" movies={recent} emptyMessage="No movies added yet." />

          <section className="section-block">
            <div className="section-head">
              <h2 className="section-title">Surprise me</h2>
            </div>
            <div className="surprise-card">
              <p className="surprise-copy">Pick a random movie from your planned list.</p>
              <button type="button" className="btn-secondary" onClick={handleSurprise} disabled={picking}>
                {picking ? "Picking..." : "Pick a movie"}
              </button>
              {surprise?.movie && <p className="surprise-result">Watch next: <strong>{surprise.movie.title}</strong></p>}
              {surprise?.none && <p className="surprise-result">No planned movies right now. Add one to your list.</p>}
            </div>
          </section>

          <section className="section-block">
            <div className="section-head">
              <h2 className="section-title">Quote of the day</h2>
            </div>
            <div className="quote-card">
              <p>{quote}</p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default HomePage;
