const express = require("express");
const cors = require("cors");
const movieRoutes = require("./routes/movieRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Movie Watchlist API is running!");
});

app.use("/api/movies", movieRoutes);

// Handle unknown routes with a clear JSON response.
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Central error handler (keeps stack traces out of API responses).
app.use((err, req, res, next) => {
    const status = err.statusCode || err.status || 500;
    if (status >= 500) {
        return res.status(500).json({ message: "Internal server error" });
    }
    // For client errors (e.g. invalid JSON body), return a clear message.
    const message = err.message || "Bad request";
    return res.status(status).json({ message });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
