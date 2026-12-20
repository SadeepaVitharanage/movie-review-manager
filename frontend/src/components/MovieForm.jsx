import { useEffect, useState } from "react";

const GENRES = ["Action", "Adventure", "Animation", "Comedy", "Drama", "Fantasy", "Horror", "Romance", "Sci-Fi", "Thriller", "Other"];
const EMPTY_FORM = { title: "", releaseYear: "", genre: "", duration: "", director: "", description: "", posterUrl: "" };
const MAX_IMAGE_SIZE = 1.5 * 1024 * 1024;

function validate(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = "Title is required.";
  if (values.releaseYear !== "") {
    const year = Number(values.releaseYear);
    const maxYear = new Date().getFullYear() + 1;
    if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
      errors.releaseYear = `Enter a year between 1888 and ${maxYear}.`;
    }
  }
  const poster = values.posterUrl.trim();
  if (poster && !/^https?:\/\/.+/i.test(poster) && !/^data:image\//i.test(poster)) {
    errors.posterUrl = "Use an image URL (http/https) or upload an image file.";
  }
  return errors;
}

function MovieForm({ mode, initialMovie, onClose, onSubmit, saving }) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (mode === "edit" && initialMovie) {
      setValues({
        title: initialMovie.title || "",
        releaseYear: initialMovie.releaseYear == null ? "" : String(initialMovie.releaseYear),
        genre: initialMovie.genre || "",
        duration: initialMovie.duration || "",
        director: initialMovie.director || "",
        description: initialMovie.description || "",
        posterUrl: initialMovie.posterUrl || "",
      });
    } else {
      setValues(EMPTY_FORM);
    }
    setErrors({});
    setSubmitError("");
    setDragActive(false);
  }, [mode, initialMovie]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setSubmitError("");
  };

  const handlePosterFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, posterUrl: "Please choose an image file." }));
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setErrors((prev) => ({ ...prev, posterUrl: "Image is too large. Use an image under 1.5 MB." }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setValues((prev) => ({ ...prev, posterUrl: String(reader.result || "") }));
      setErrors((prev) => ({ ...prev, posterUrl: "" }));
      setSubmitError("");
    };
    reader.onerror = () => {
      setErrors((prev) => ({ ...prev, posterUrl: "Could not read the image file." }));
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (event) => {
    const file = event.target.files?.[0];
    handlePosterFile(file);
    event.target.value = "";
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    handlePosterFile(file);
  };

  const clearPoster = () => {
    setValues((prev) => ({ ...prev, posterUrl: "" }));
    setErrors((prev) => ({ ...prev, posterUrl: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title: values.title.trim(),
      releaseYear: values.releaseYear === "" ? null : Number(values.releaseYear),
      genre: values.genre.trim(),
      duration: values.duration.trim(),
      director: values.director.trim(),
      description: values.description.trim(),
      posterUrl: values.posterUrl.trim(),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setSubmitError(err.message || "Could not save movie.");
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={mode === "edit" ? "Edit movie" : "Add movie"}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <p className="modal-eyebrow">Movie details</p>
            <h2 className="modal-title">{mode === "edit" ? "Edit movie" : "Add movie"}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M7 7l10 10M17 7 7 17" />
            </svg>
          </button>
        </div>

        <form className="movie-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Title *</span>
            <input className="input" name="title" value={values.title} onChange={handleChange} placeholder="Movie title" maxLength={120} />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </label>

          <div className="form-row">
            <label className="form-field">
              <span>Release year</span>
              <input className="input" name="releaseYear" type="number" value={values.releaseYear} onChange={handleChange} placeholder="2010" min="1888" max={new Date().getFullYear() + 1} />
              {errors.releaseYear && <span className="field-error">{errors.releaseYear}</span>}
            </label>

            <label className="form-field">
              <span>Genre</span>
              <select className="input" name="genre" value={values.genre} onChange={handleChange}>
                <option value="">Select a genre</option>
                {GENRES.map((genre) => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-row">
            <label className="form-field">
              <span>Duration</span>
              <input className="input" name="duration" value={values.duration} onChange={handleChange} placeholder="e.g. 148 min" maxLength={40} />
            </label>

            <label className="form-field">
              <span>Director</span>
              <input className="input" name="director" value={values.director} onChange={handleChange} placeholder="Director name" maxLength={80} />
            </label>
          </div>

          <label className="form-field">
            <span>Description</span>
            <textarea className="input input-textarea" name="description" value={values.description} onChange={handleChange} placeholder="Short description" rows={4} maxLength={500} />
          </label>

          <div className="form-field">
            <span>Poster image</span>
            <div
              className={`upload-dropzone ${dragActive ? "is-active" : ""}`}
              onDragEnter={handleDragOver}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="upload-dropzone-inner">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M12 16V4M8 8l4-4 4 4" />
                  <path d="M4 17v2h16v-2" />
                </svg>
                <p className="upload-title">Drag and drop an image here</p>
                <p className="upload-hint">PNG, JPG, or WEBP. Max 1.5 MB.</p>
                <label className="btn-secondary btn-small upload-btn">
                  Choose image
                  <input type="file" accept="image/*" className="upload-input" onChange={handleFileInput} />
                </label>
              </div>
            </div>
          </div>

          <label className="form-field">
            <span>Poster URL (optional)</span>
            <input className="input" name="posterUrl" value={values.posterUrl.startsWith("data:image/") ? "" : values.posterUrl} onChange={handleChange} placeholder="https://..." />
            <span className="field-hint">Paste a URL, or upload an image above.</span>
            {errors.posterUrl && <span className="field-error">{errors.posterUrl}</span>}
          </label>

          {values.posterUrl.trim() && (
            <div className="poster-preview-wrap">
              <div className="poster-preview-head">
                <p className="poster-preview-label">Poster preview</p>
                <button type="button" className="btn-secondary btn-small" onClick={clearPoster}>Remove image</button>
              </div>
              <img className="poster-preview" src={values.posterUrl} alt="Poster preview" onError={(e) => { e.currentTarget.style.display = "none"; }} />
            </div>
          )}

          {submitError && <div className="form-submit-error">{submitError}</div>}

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving..." : mode === "edit" ? "Save changes" : "Add movie"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MovieForm;
