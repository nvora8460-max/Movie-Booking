import express from "express";
import cors from "cors";
import "dotenv/config";
import path from "path";
import { connectDB } from "./config/db.js";
import userRouter from "./routes/userRoutes.js";
import movieRouter from "./routes/movieRouter.js";
import bookingRouter from "./routes/bookingRouter.js";
import Movie from "./models/movieModel.js";
import { seedInitialMovies } from "./controllers/moviesController.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploads statically
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// API Routes
app.use("/api/auth", userRouter);
app.use("/api/movies", movieRouter);
app.use("/api/bookings", bookingRouter);

app.get("/", (req, res) => {
  res.json({ status: "API Working", service: "CinemaX Movie Booking Backend" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Connect to Database and auto-seed if empty
const startServer = async () => {
  try {
    await connectDB();
    const movieCount = await Movie.countDocuments();
    if (movieCount === 0) {
      console.log("No movies found in database. Auto-seeding initial blockbuster movies...");
      await seedInitialMovies();
    } else {
      console.log(`Database ready with ${movieCount} movies.`);
    }

    app.listen(port, () => {
      console.log(`Server running on port http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
  }
};

startServer();
