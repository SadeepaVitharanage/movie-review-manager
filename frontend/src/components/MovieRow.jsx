import MiniMovieCard from "./MiniMovieCard";

function MovieRow({ title, movies, emptyMessage }) {
  return (
    <section className="section-block">
      <div className="section-head">
        <h2 className="section-title">{title}</h2>
      </div>
      {movies.length === 0 ? (
        <p className="section-empty">{emptyMessage}</p>
      ) : (
        <div className="movie-row" aria-label={title}>
          {movies.map((movie) => (
            <MiniMovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </section>
  );
}

export default MovieRow;
