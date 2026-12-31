import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import {
  createMovie,
  getMovies,
  getMovieById,
  updateMovie,
  deleteMovie,
  seedInitialMovies,
} from "../controllers/moviesController.js";

const movieRouter = express.Router();

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e5);
    const ext = path.extname(file.originalname);
    cb(null, `movie-${unique}${ext}`);
  },
});

const upload = multer({ storage }).fields([
  { name: "poster", maxCount: 1 },
  { name: "banner", maxCount: 1 },
  { name: "trailerUrl", maxCount: 1 },
  { name: "videoUrl", maxCount: 1 },
  { name: "ltThumbnail", maxCount: 1 },
  { name: "castFiles", maxCount: 20 },
  { name: "directorsFiles", maxCount: 20 },
  { name: "producersFiles", maxCount: 20 },
]);

movieRouter.get("/seed", seedInitialMovies);
movieRouter.get("/", getMovies);
movieRouter.get("/:id", getMovieById);
movieRouter.post("/", upload, createMovie);
movieRouter.put("/:id", upload, updateMovie);
movieRouter.delete("/:id", deleteMovie);

export default movieRouter;
