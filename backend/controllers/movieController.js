const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "../data/movies.json");
const VALID_STATUSES = ["PLANNED", "WATCHING", "WATCHED"];

function readMovies() {
    let raw;
    try {
        raw = fs.readFileSync(DATA_FILE, "utf8");
    } catch (err) {
        if (err.code === "ENOENT") {
            // If the file is missing, recreate it with an empty list.
            fs.writeFileSync(DATA_FILE, "[]\n", "utf8");
            return [];
        }
        const error = new Error("Could not read movies data file");
        error.statusCode = 500;
        throw error;
    }

    const trimmed = raw.trim();
    if (trimmed === "") {
        // Empty file is treated as no movies (safe default).
        return [];
    }

    try {
        const data = JSON.parse(trimmed);
        if (!Array.isArray(data)) {
            const error = new Error("Movies data file is invalid");
            error.statusCode = 500;
            throw error;
        }
        return data;
    } catch (err) {
        if (err.statusCode === 500) {
            throw err;
        }
        const error = new Error("Movies data file contains invalid JSON");
        error.statusCode = 500;
        throw error;
    }
}

function writeMovies(movies) {
    const tempFile = `${DATA_FILE}.tmp`;
    try {
        const payload = JSON.stringify(movies, null, 2) + "\n";
        fs.writeFileSync(tempFile, payload, "utf8");
        fs.renameSync(tempFile, DATA_FILE);
    } catch (err) {
        try {
            if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
        } catch (_) {
            // Ignore cleanup errors.
        }
        const error = new Error("Could not save movies data");
        error.statusCode = 500;
        throw error;
    }
}

function handleError(res, err) {
    const status = err.statusCode || 500;
    const message = status === 500
        ? (err.message || "Internal server error")
        : err.message;
    return res.status(status).json({ message });
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function isValidYear(value) {
    const year = Number(value);
    const currentYear = new Date().getFullYear() + 1;
    return Number.isInteger(year) && year >= 1888 && year <= currentYear;
}

function parseYear(value) {
    return Number(value);
}

function isValidRating(value) {
    if (value === null) {
        return true;
    }
    if (typeof value !== "number" || Number.isNaN(value)) {
        return false;
    }
    return value >= 1 && value <= 10;
}

function normalizeStringField(value, fieldName) {
    if (value === undefined) {
        return { value: undefined };
    }
    if (typeof value !== "string") {
        return { error: `${fieldName} must be a string` };
    }
    return { value: value.trim() };
}

function generateId(movies) {
    let id;
    do {
        id = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    } while (movies.some((movie) => movie.id === id));
    return id;
}

function findMovieIndex(movies, id) {
    return movies.findIndex((movie) => movie.id === id);
}

function toMovieResponse(movie) {
    return movie;
}

function getAllMovies(req, res) {
    try {
        const movies = readMovies();
        return res.status(200).json(movies);
    } catch (err) {
        return handleError(res, err);
    }
}

function getMovieById(req, res) {
    try {
        const movies = readMovies();
        const movie = movies.find((item) => item.id === req.params.id);
        if (!movie) {
            return res.status(404).json({ message: "Movie not found" });
        }
        return res.status(200).json(movie);
    } catch (err) {
        return handleError(res, err);
    }
}

function createMovie(req, res) {
    try {
        const body = req.body || {};
        const { title, releaseYear, genre, description, posterUrl, director, duration } = body;

        if (!isNonEmptyString(title)) {
            return res.status(400).json({ message: "Movie title is required" });
        }

        if (releaseYear !== undefined && releaseYear !== null && releaseYear !== "") {
            if (!isValidYear(releaseYear)) {
                return res.status(400).json({ message: "Release year must be a valid year" });
            }
        }

        const genreResult = normalizeStringField(genre === undefined ? "" : genre, "Genre");
        if (genreResult.error) {
            return res.status(400).json({ message: genreResult.error });
        }

        const descriptionResult = normalizeStringField(
            description === undefined ? "" : description,
            "Description"
        );
        if (descriptionResult.error) {
            return res.status(400).json({ message: descriptionResult.error });
        }

        const posterUrlResult = normalizeStringField(
            posterUrl === undefined ? "" : posterUrl,
            "Poster URL"
        );
        if (posterUrlResult.error) {
            return res.status(400).json({ message: posterUrlResult.error });
        }

        const directorResult = normalizeStringField(director === undefined ? "" : director, "Director");
        if (directorResult.error) {
            return res.status(400).json({ message: directorResult.error });
        }

        let durationValue = "";
        if (duration !== undefined && duration !== null && duration !== "") {
            if (typeof duration !== "string" && typeof duration !== "number") {
                return res.status(400).json({ message: "Duration must be a string or number" });
            }
            durationValue = String(duration).trim();
        }

        const movies = readMovies();
        const newMovie = {
            id: generateId(movies),
            title: title.trim(),
            releaseYear:
                releaseYear === undefined || releaseYear === null || releaseYear === ""
                    ? null
                    : parseYear(releaseYear),
            genre: genreResult.value,
            duration: durationValue,
            director: directorResult.value,
            description: descriptionResult.value,
            posterUrl: posterUrlResult.value,
            status: "PLANNED",
            rating: null,
            review: "",
            isFavorite: false,
            addedDate: new Date().toISOString(),
            watchedDate: null
        };

        movies.push(newMovie);
        writeMovies(movies);

        return res.status(201).json({
            message: "Movie added successfully",
            movie: newMovie
        });
    } catch (err) {
        return handleError(res, err);
    }
}

function updateMovie(req, res) {
    try {
        const movies = readMovies();
        const index = findMovieIndex(movies, req.params.id);
        if (index === -1) {
            return res.status(404).json({ message: "Movie not found" });
        }

        const body = req.body || {};
        const { title, releaseYear, genre, description, posterUrl, director, duration } = body;
        const existing = movies[index];
        const updated = { ...existing };

        if (title !== undefined) {
            if (!isNonEmptyString(title)) {
                return res.status(400).json({ message: "Movie title is required" });
            }
            updated.title = title.trim();
        }

        if (releaseYear !== undefined) {
            if (releaseYear === null || releaseYear === "") {
                updated.releaseYear = null;
            } else if (!isValidYear(releaseYear)) {
                return res.status(400).json({ message: "Release year must be a valid year" });
            } else {
                updated.releaseYear = parseYear(releaseYear);
            }
        }

        if (genre !== undefined) {
            const result = normalizeStringField(genre, "Genre");
            if (result.error) {
                return res.status(400).json({ message: result.error });
            }
            updated.genre = result.value;
        }

        if (description !== undefined) {
            const result = normalizeStringField(description, "Description");
            if (result.error) {
                return res.status(400).json({ message: result.error });
            }
            updated.description = result.value;
        }

        if (posterUrl !== undefined) {
            const result = normalizeStringField(posterUrl, "Poster URL");
            if (result.error) {
                return res.status(400).json({ message: result.error });
            }
            updated.posterUrl = result.value;
        }

        if (director !== undefined) {
            const result = normalizeStringField(director, "Director");
            if (result.error) {
                return res.status(400).json({ message: result.error });
            }
            updated.director = result.value;
        }

        if (duration !== undefined) {
            if (duration === null || duration === "") {
                updated.duration = "";
            } else if (typeof duration !== "string" && typeof duration !== "number") {
                return res.status(400).json({ message: "Duration must be a string or number" });
            } else {
                updated.duration = String(duration).trim();
            }
        }

        // Keep system-managed fields unchanged.
        updated.id = existing.id;
        updated.addedDate = existing.addedDate;
        updated.watchedDate = existing.watchedDate;
        updated.status = existing.status;
        updated.rating = existing.rating;
        updated.review = existing.review;
        updated.isFavorite = existing.isFavorite;

        movies[index] = updated;
        writeMovies(movies);

        return res.status(200).json({
            message: "Movie updated successfully",
            movie: updated
        });
    } catch (err) {
        return handleError(res, err);
    }
}

function deleteMovie(req, res) {
    try {
        const movies = readMovies();
        const index = findMovieIndex(movies, req.params.id);
        if (index === -1) {
            return res.status(404).json({ message: "Movie not found" });
        }

        const deleted = movies.splice(index, 1)[0];
        writeMovies(movies);

        return res.status(200).json({
            message: "Movie deleted successfully",
            movie: deleted
        });
    } catch (err) {
        return handleError(res, err);
    }
}

function updateMovieStatus(req, res) {
    try {
        const { status } = req.body || {};
        if (!isNonEmptyString(status) || !VALID_STATUSES.includes(status.trim().toUpperCase())) {
            return res.status(400).json({
                message: "Status must be one of: PLANNED, WATCHING, WATCHED"
            });
        }

        const normalizedStatus = status.trim().toUpperCase();
        const movies = readMovies();
        const index = findMovieIndex(movies, req.params.id);
        if (index === -1) {
            return res.status(404).json({ message: "Movie not found" });
        }

        const movie = movies[index];
        movie.status = normalizedStatus;
        movie.watchedDate = normalizedStatus === "WATCHED" ? new Date().toISOString() : null;

        movies[index] = movie;
        writeMovies(movies);

        return res.status(200).json({
            message: "Movie status updated successfully",
            movie
        });
    } catch (err) {
        return handleError(res, err);
    }
}

function updateMovieReview(req, res) {
    try {
        const body = req.body || {};
        const { rating, review } = body;

        if (rating !== undefined && !isValidRating(rating)) {
            return res.status(400).json({
                message: "Rating must be null or a number between 1 and 10"
            });
        }

        if (review !== undefined && typeof review !== "string") {
            return res.status(400).json({ message: "Review must be a string" });
        }

        const movies = readMovies();
        const index = findMovieIndex(movies, req.params.id);
        if (index === -1) {
            return res.status(404).json({ message: "Movie not found" });
        }

        const movie = movies[index];
        if (rating !== undefined) {
            movie.rating = rating;
        }
        if (review !== undefined) {
            movie.review = review.trim();
        }

        movies[index] = movie;
        writeMovies(movies);

        return res.status(200).json({
            message: "Movie review updated successfully",
            movie
        });
    } catch (err) {
        return handleError(res, err);
    }
}

function toggleFavorite(req, res) {
    try {
        const movies = readMovies();
        const index = findMovieIndex(movies, req.params.id);
        if (index === -1) {
            return res.status(404).json({ message: "Movie not found" });
        }

        const body = req.body || {};
        const movie = movies[index];

        // If isFavorite is provided, validate it; otherwise toggle.
        if (body.isFavorite !== undefined) {
            if (typeof body.isFavorite !== "boolean") {
                return res.status(400).json({ message: "isFavorite must be a boolean" });
            }
            movie.isFavorite = body.isFavorite;
        } else {
            movie.isFavorite = !movie.isFavorite;
        }

        movies[index] = movie;
        writeMovies(movies);

        return res.status(200).json({
            message: "Movie favorite status updated successfully",
            movie
        });
    } catch (err) {
        return handleError(res, err);
    }
}

function searchMovies(req, res) {
    try {
        const movies = readMovies();
        const { title, genre, year, status, rating, favorite } = req.query;

        let results = movies;

        if (title !== undefined) {
            if (typeof title !== "string") {
                return res.status(400).json({ message: "Title filter must be a string" });
            }
            const needle = title.trim().toLowerCase();
            results = results.filter((movie) =>
                (movie.title || "").toLowerCase().includes(needle)
            );
        }

        if (genre !== undefined) {
            if (typeof genre !== "string") {
                return res.status(400).json({ message: "Genre filter must be a string" });
            }
            const needle = genre.trim().toLowerCase();
            results = results.filter(
                (movie) => (movie.genre || "").toLowerCase() === needle
            );
        }

        if (year !== undefined) {
            if (!isValidYear(year)) {
                return res.status(400).json({ message: "Year filter must be a valid year" });
            }
            const targetYear = parseYear(year);
            results = results.filter((movie) => movie.releaseYear === targetYear);
        }

        if (status !== undefined) {
            if (typeof status !== "string" || !VALID_STATUSES.includes(status.trim().toUpperCase())) {
                return res.status(400).json({
                    message: "Status filter must be one of: PLANNED, WATCHING, WATCHED"
                });
            }
            const targetStatus = status.trim().toUpperCase();
            results = results.filter((movie) => movie.status === targetStatus);
        }

        if (rating !== undefined) {
            const numericRating = Number(rating);
            if (
                typeof rating !== "string" ||
                !Number.isFinite(numericRating) ||
                !isValidRating(numericRating) ||
                numericRating === null
            ) {
                return res.status(400).json({
                    message: "Rating filter must be a number between 1 and 10"
                });
            }
            results = results.filter((movie) => movie.rating === numericRating);
        }

        if (favorite !== undefined) {
            if (typeof favorite !== "string" || !["true", "false"].includes(favorite.toLowerCase())) {
                return res.status(400).json({
                    message: "Favorite filter must be true or false"
                });
            }
            const targetFavorite = favorite.toLowerCase() === "true";
            results = results.filter((movie) => movie.isFavorite === targetFavorite);
        }

        return res.status(200).json(results);
    } catch (err) {
        return handleError(res, err);
    }
}

function getMovieStats(req, res) {
    try {
        const movies = readMovies();
        const totalMovies = movies.length;
        const plannedMovies = movies.filter((movie) => movie.status === "PLANNED").length;
        const watchingMovies = movies.filter((movie) => movie.status === "WATCHING").length;
        const watchedMovies = movies.filter((movie) => movie.status === "WATCHED").length;
        const favoriteMovies = movies.filter((movie) => movie.isFavorite === true).length;

        const ratedMovies = movies.filter(
            (movie) => typeof movie.rating === "number" && !Number.isNaN(movie.rating)
        );
        const averageRating =
            ratedMovies.length === 0
                ? 0
                : Number(
                    (
                        ratedMovies.reduce((sum, movie) => sum + movie.rating, 0) /
                        ratedMovies.length
                    ).toFixed(2)
                );

        return res.status(200).json({
            totalMovies,
            plannedMovies,
            watchingMovies,
            watchedMovies,
            favoriteMovies,
            averageRating
        });
    } catch (err) {
        return handleError(res, err);
    }
}

module.exports = {
    getAllMovies,
    getMovieById,
    createMovie,
    updateMovie,
    deleteMovie,
    updateMovieStatus,
    updateMovieReview,
    toggleFavorite,
    searchMovies,
    getMovieStats
};
