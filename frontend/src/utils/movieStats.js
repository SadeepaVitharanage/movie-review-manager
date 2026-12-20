export function getByStatus(movies, status) {
  return movies.filter((movie) => movie.status === status);
}

export function getFavorites(movies) {
  return movies.filter((movie) => movie.isFavorite);
}

export function getRecentMovies(movies, limit = 4) {
  return [...movies]
    .sort((a, b) => new Date(b.addedDate || 0) - new Date(a.addedDate || 0))
    .slice(0, limit);
}

export function getLatestWatched(movies, limit = 5) {
  return movies
    .filter((movie) => movie.status === "WATCHED" && movie.watchedDate)
    .sort((a, b) => new Date(b.watchedDate) - new Date(a.watchedDate))
    .slice(0, limit);
}

export function getGenreCounts(movies) {
  const counts = {};
  for (const movie of movies) {
    const genre = (movie.genre || "").trim();
    if (!genre) continue;
    counts[genre] = (counts[genre] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

export function getRatingCounts(movies) {
  const counts = Array.from({ length: 10 }, (_, i) => ({ label: String(i + 1), value: 0 }));
  for (const movie of movies) {
    if (typeof movie.rating === "number" && movie.rating >= 1 && movie.rating <= 10) {
      counts[movie.rating - 1].value += 1;
    }
  }
  return counts;
}

export function getReviewCount(movies) {
  return movies.filter((movie) => typeof movie.review === "string" && movie.review.trim().length > 0).length;
}

export function getBadges(stats, movies) {
  const total = stats?.totalMovies ?? movies.length;
  const watched = stats?.watchedMovies ?? movies.filter((m) => m.status === "WATCHED").length;
  const favorites = stats?.favoriteMovies ?? movies.filter((m) => m.isFavorite).length;
  const avg = stats?.averageRating ?? 0;
  const ratedCount = movies.filter((m) => typeof m.rating === "number").length;
  const reviewCount = getReviewCount(movies);

  return [
    { id: "first", name: "First Movie", hint: "Add 1 movie", unlocked: total >= 1 },
    { id: "fan", name: "Movie Fan", hint: "Watch 10 movies", unlocked: watched >= 10 },
    { id: "heart", name: "Heart Collector", hint: "Favorite 5 movies", unlocked: favorites >= 5 },
    { id: "critic", name: "Little Critic", hint: "Write 5 reviews", unlocked: reviewCount >= 5 },
    { id: "picky", name: "Picky Rater", hint: "Average rating above 8 (3+ rated)", unlocked: avg > 8 && ratedCount >= 3 },
  ];
}
