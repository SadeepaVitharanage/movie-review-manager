const express = require("express");
const router = express.Router();

const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../data/movies.json");

// GET - Get all movies
router.get("/", (req, res) => {
	const movies = JSON.parse(fs.readFileSync(filePath, "utf8"));
	res.json(movies);
});

// POST - Add a new movie
router.post("/", (req, res) => {
	const movies = JSON.parse(fs.readFileSync(filePath, "utf8"));

	const { title, releaseYear, genre } = req.body;

	if (!title) {
		return res.status(400).json({
			message: "Movie title is required"
		});
	}

	const newMovie = {
		id: Date.now().toString(),
		title,
		releaseYear,
		genre,
		status: "PLANNED",
		rating: null,
		review: "",
		isFavorite: false,
		addedDate: new Date().toISOString(),
		watchedDate: null
	};

	movies.push(newMovie);

	fs.writeFileSync(filePath, JSON.stringify(movies, null, 2));

	res.status(201).json({
		message: "Movie added successfully!",
		movie: newMovie
	});
});

module.exports = router;
