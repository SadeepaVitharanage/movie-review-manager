const express = require("express");
const router = express.Router();
const movieController = require("../controllers/movieController");

// Collection routes
router.get("/", movieController.getAllMovies);
router.post("/", movieController.createMovie);

// Specific named routes must come before /:id
router.get("/search", movieController.searchMovies);
router.get("/stats", movieController.getMovieStats);

// Single-movie routes
router.get("/:id", movieController.getMovieById);
router.put("/:id", movieController.updateMovie);
router.delete("/:id", movieController.deleteMovie);
router.patch("/:id/status", movieController.updateMovieStatus);
router.patch("/:id/review", movieController.updateMovieReview);
router.patch("/:id/favorite", movieController.toggleFavorite);

module.exports = router;
