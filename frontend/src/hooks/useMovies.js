import { useCallback, useEffect, useState } from "react";
import {
  addMovie as apiAddMovie,
  changeStatus as apiChangeStatus,
  deleteMovie as apiDeleteMovie,
  getMovies as apiGetMovies,
  saveReview as apiSaveReview,
  toggleFavorite as apiToggleFavorite,
  updateMovie as apiUpdateMovie,
} from "../api/movieApi";

/*
  useState:
  - English: useState stores values (like movies/loading/error). When we update it,
    React re-renders the screen with the new value.
  - Sinhala (simple): useState kiyanne data (movies/loading/error wage) thiyaganna
    box ekak wage. api eken set karama React screen eka aluth data ekata update karanawa.

  useEffect:
  - English: useEffect runs code at a specific time. Here it runs once when the page
    loads to fetch movies from the backend.
  - Sinhala (simple): useEffect kiyanne page eka load weddi (hari welawaka) code eka
    run karanna use karana hook eka. Methana page eka open weddi movies ganna eka run wenawa.

  Custom hook (useMovies):
  - English: A custom hook is our own reusable function that uses React hooks inside.
    It keeps movie logic in one place so App.jsx stays clean.
  - Sinhala (simple): custom hook kiyanne apita hadaganna puluwan hook ekak.
    Movie logic okkoma ekama thanaka thiyanna puluwan, e nisa App.jsx eka simple wenawa.
*/
export function useMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMovies = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiGetMovies();
      // Always store an array so rendering is safe.
      setMovies(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not load movies.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  const addMovie = async (movieData) => {
    const result = await apiAddMovie(movieData);
    const newMovie = result.movie || result;
    // Add the new movie without mutating the old array.
    setMovies((prev) => [...prev, newMovie]);
    return newMovie;
  };

  const editMovie = async (id, movieData) => {
    const result = await apiUpdateMovie(id, movieData);
    const updatedMovie = result.movie || result;
    // Replace only the changed movie using map (creates a new array).
    setMovies((prev) =>
      prev.map((movie) => (movie.id === id ? updatedMovie : movie))
    );
    return updatedMovie;
  };

  const removeMovie = async (id) => {
    await apiDeleteMovie(id);
    // Remove by keeping every movie except the deleted one.
    setMovies((prev) => prev.filter((movie) => movie.id !== id));
  };

  const setStatus = async (id, status) => {
    const result = await apiChangeStatus(id, status);
    const updatedMovie = result.movie || result;
    setMovies((prev) =>
      prev.map((movie) => (movie.id === id ? updatedMovie : movie))
    );
    return updatedMovie;
  };

  const saveReview = async (id, rating, review) => {
    const result = await apiSaveReview(id, rating, review);
    const updatedMovie = result.movie || result;
    setMovies((prev) =>
      prev.map((movie) => (movie.id === id ? updatedMovie : movie))
    );
    return updatedMovie;
  };

  const toggleFav = async (id) => {
    const result = await apiToggleFavorite(id);
    const updatedMovie = result.movie || result;
    setMovies((prev) =>
      prev.map((movie) => (movie.id === id ? updatedMovie : movie))
    );
    return updatedMovie;
  };

  return {
    movies,
    loading,
    error,
    addMovie,
    editMovie,
    removeMovie,
    setStatus,
    saveReview,
    toggleFav,
    reload: loadMovies,
  };
}
