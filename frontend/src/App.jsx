import { useCallback, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import BackgroundMagic from "./components/BackgroundMagic";
import MusicPlayer from "./components/MusicPlayer";
import MovieForm from "./components/MovieForm";
import ReviewModal from "./components/ReviewModal";
import Toast from "./components/Toast";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import MoviesPage from "./pages/MoviesPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import MovieDetailsPage from "./pages/MovieDetailsPage";
import NotFoundPage from "./pages/NotFoundPage";
import { useMovies } from "./hooks/useMovies";
import { useProfile } from "./hooks/useProfile";

function App() {
  const {
    movies,
    loading,
    error,
    addMovie,
    editMovie,
    removeMovie,
    setStatus,
    saveReview,
    toggleFav,
    reload,
  } = useMovies();
  const { profile, updateProfile, resetProfile } = useProfile();

  const [showForm, setShowForm] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [reviewMovie, setReviewMovie] = useState(null);
  const [savingForm, setSavingForm] = useState(false);
  const [savingReview, setSavingReview] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
  }, []);
  const closeToast = useCallback(() => setToast(null), []);

  const openAddForm = () => { setEditingMovie(null); setShowForm(true); };
  const openEditForm = (movie) => { setEditingMovie(movie); setShowForm(true); };
  const closeForm = () => { if (savingForm) return; setShowForm(false); setEditingMovie(null); };

  const handleFormSubmit = async (payload) => {
    setSavingForm(true);
    try {
      if (editingMovie) {
        await editMovie(editingMovie.id, payload);
        showToast("Movie updated.");
      } else {
        await addMovie(payload);
        showToast("Movie added.");
      }
      setShowForm(false);
      setEditingMovie(null);
    } catch (err) {
      showToast(err.message || "Could not save movie.", "error");
      throw err;
    } finally {
      setSavingForm(false);
    }
  };

  const handleDeleteRequest = (movie) => setConfirmingDeleteId(movie.id);
  const handleConfirmDelete = async (movie) => {
    setDeletingId(movie.id);
    try {
      await removeMovie(movie.id);
      showToast("Movie deleted.");
      if (reviewMovie?.id === movie.id) setReviewMovie(null);
    } catch (err) {
      showToast(err.message || "Could not delete movie.", "error");
    } finally {
      setDeletingId(null);
      setConfirmingDeleteId(null);
    }
  };

  const handleStatusChange = async (movie, status) => {
    try {
      const updated = await setStatus(movie.id, status);
      showToast(status === "WATCHED" ? "Marked as watched." : "Status updated.");
      return updated;
    } catch (err) {
      showToast(err.message || "Could not update status.", "error");
      return null;
    }
  };

  const handleToggleFavorite = async (movie) => {
    try {
      const updated = await toggleFav(movie.id);
      showToast(updated.isFavorite ? "Added to favorites." : "Removed from favorites.");
      return updated;
    } catch (err) {
      showToast(err.message || "Could not update favorite.", "error");
      return null;
    }
  };

  const handleSaveReview = async (id, rating, review) => {
    setSavingReview(true);
    try {
      await saveReview(id, rating, review);
      showToast("Review saved.");
      setReviewMovie(null);
    } catch (err) {
      showToast(err.message || "Could not save review.", "error");
      throw err;
    } finally {
      setSavingReview(false);
    }
  };

  const shared = {
    movies,
    loading,
    error,
    reload,
    profile,
    updateProfile,
    resetProfile,
    showToast,
    openAddForm,
    openEditForm,
    openReview: (movie) => setReviewMovie(movie),
    onDeleteRequest: handleDeleteRequest,
    onConfirmDelete: handleConfirmDelete,
    onCancelDelete: () => setConfirmingDeleteId(null),
    onStatusChange: handleStatusChange,
    onToggleFavorite: handleToggleFavorite,
    confirmingDeleteId,
    deletingId,
  };

  return (
    <div className="app-shell">
      <BackgroundMagic />
      <MusicPlayer />
      <main className="main-content">
        <Routes>
          <Route element={<Layout profile={profile} onAddMovie={openAddForm} />}>
            <Route path="/" element={<HomePage ctx={shared} />} />
            <Route path="/movies" element={<MoviesPage ctx={shared} />} />
            <Route path="/movies/:id" element={<MovieDetailsPage ctx={shared} />} />
            <Route path="/watchlist" element={<MoviesPage ctx={shared} preset={{ view: "watchlist" }} />} />
            <Route path="/watched" element={<MoviesPage ctx={shared} preset={{ view: "watched" }} />} />
            <Route path="/favorites" element={<MoviesPage ctx={shared} preset={{ view: "favorites" }} />} />
            <Route path="/dashboard" element={<Navigate to="/" replace />} />
            <Route path="/stats" element={<DashboardPage ctx={shared} />} />
            <Route path="/profile" element={<ProfilePage ctx={shared} />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </main>

      {showForm && (
        <MovieForm
          mode={editingMovie ? "edit" : "add"}
          initialMovie={editingMovie}
          onClose={closeForm}
          onSubmit={handleFormSubmit}
          saving={savingForm}
        />
      )}
      {reviewMovie && (
        <ReviewModal
          movie={reviewMovie}
          onClose={() => (savingReview ? null : setReviewMovie(null))}
          onSave={handleSaveReview}
          saving={savingReview}
        />
      )}
      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}

export default App;
