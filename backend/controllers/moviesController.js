import mongoose from "mongoose";
import Movie from "../models/movieModel.js";
import path from "path";
import fs from "fs";

const API_BASE = process.env.API_BASE || "http://localhost:5000";

// Helper to construct full upload URL
const getUploadUrl = (val) => {
  if (!val) return null;
  if (typeof val === "string" && /^(https?:\/\/)/.test(val)) return val;
  const cleaned = String(val).replace(/^uploads[\/\\]/, "");
  if (!cleaned) return null;
  return `${API_BASE}/uploads/${cleaned}`;
};

// Extract filename
const extractFilenameFromUrl = (u) => {
  if (!u || typeof u !== "string") return null;
  const parts = u.split("/uploads/");
  if (parts[1]) return parts[1];
  if (u.startsWith("uploads/")) return u.replace(/^uploads\//, "");
  return /^[^\/]+\.[a-zA-Z0-9]+$/.test(u) ? u : null;
};

// Safe file unlink
const tryUnlinkUploadUrl = (urlOrFilename) => {
  const fn = extractFilenameFromUrl(urlOrFilename);
  if (!fn) return;
  const filepath = path.join(process.cwd(), "uploads", fn);
  fs.unlink(filepath, (err) => {
    if (err && err.code !== "ENOENT") console.warn("Failed to unlink file", filepath, err?.message);
  });
};

const safeParseJSON = (v) => {
  if (!v) return null;
  if (typeof v === "object") return v;
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
};

const normalizePerson = (p) => {
  if (!p) return { name: "", role: "", file: null, preview: null };
  const img = p.file || p.preview || p.image || null;
  return {
    name: p.name || "",
    role: p.role || "",
    file: img ? getUploadUrl(img) : null,
    preview: img ? getUploadUrl(img) : null,
  };
};

const normalizeMovieForOutput = (m) => {
  if (!m) return null;
  const doc = m.toObject ? m.toObject() : { ...m };

  doc.poster = getUploadUrl(doc.poster) || doc.poster;
  doc.banner = getUploadUrl(doc.banner) || doc.banner || doc.poster;
  doc.cast = (doc.cast || []).map(normalizePerson);
  doc.directors = (doc.directors || []).map(normalizePerson);
  doc.producers = (doc.producers || []).map(normalizePerson);

  if (doc.latestTrailer) {
    doc.latestTrailer.thumbnail = getUploadUrl(doc.latestTrailer.thumbnail) || doc.latestTrailer.thumbnail;
    doc.latestTrailer.directors = (doc.latestTrailer.directors || []).map(normalizePerson);
    doc.latestTrailer.producers = (doc.latestTrailer.producers || []).map(normalizePerson);
    doc.latestTrailer.singers = (doc.latestTrailer.singers || []).map(normalizePerson);
  }

  // Fallback defaults
  if (!doc.seatPrices || !doc.seatPrices.standard) {
    doc.seatPrices = { standard: 220, recliner: 420 };
  }
  if (!doc.auditorium) {
    doc.auditorium = "Audi 1 - Dolby Atmos 4K";
  }

  return doc;
};

// GET /api/movies
export const getMovies = async (req, res) => {
  try {
    const { category, type, search, sort = "createdAt", order = "-1", page = 1, limit = 50 } = req.query;

    const filter = {};
    if (category && category !== "All") {
      filter.categories = { $in: [new RegExp(`^${category.trim()}$`, "i")] };
    }
    if (type && type !== "all") {
      filter.type = type.trim();
    }
    if (search && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { movieName: { $regex: q, $options: "i" } },
        { story: { $regex: q, $options: "i" } },
        { categories: { $in: [new RegExp(q, "i")] } },
      ];
    }

    const sortObj = {};
    sortObj[sort] = order === "1" ? 1 : -1;

    const pg = Math.max(1, parseInt(page, 10) || 1);
    const lim = Math.min(100, parseInt(limit, 10) || 50);
    const skip = (pg - 1) * lim;

    const total = await Movie.countDocuments(filter);
    const movies = await Movie.find(filter).sort(sortObj).skip(skip).limit(lim).lean();

    const normalized = movies.map(normalizeMovieForOutput);

    return res.status(200).json({
      success: true,
      total,
      page: pg,
      limit: lim,
      count: normalized.length,
      movies: normalized,
    });
  } catch (error) {
    console.error("getMovies error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/movies/:id
export const getMovieById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid movie ID" });
    }

    const movie = await Movie.findById(id).lean();
    if (!movie) {
      return res.status(404).json({ success: false, message: "Movie not found" });
    }

    return res.status(200).json({
      success: true,
      movie: normalizeMovieForOutput(movie),
    });
  } catch (error) {
    console.error("getMovieById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/movies
export const createMovie = async (req, res) => {
  try {
    const body = req.body || {};

    const posterUrl = req.files?.poster?.[0]?.filename
      ? `uploads/${req.files.poster[0].filename}`
      : body.poster || "";

    const bannerUrl = req.files?.banner?.[0]?.filename
      ? `uploads/${req.files.banner[0].filename}`
      : body.banner || posterUrl;

    const trailerUrl = req.files?.trailerUrl?.[0]?.filename
      ? `uploads/${req.files.trailerUrl[0].filename}`
      : body.trailerUrl || "";

    const videoUrl = req.files?.videoUrl?.[0]?.filename
      ? `uploads/${req.files.videoUrl[0].filename}`
      : body.videoUrl || "";

    let categories = safeParseJSON(body.categories);
    if (!categories) {
      categories = body.categories
        ? String(body.categories)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
    }

    const slots = safeParseJSON(body.slots) || [];
    const seatPrices = safeParseJSON(body.seatPrices) || {
      standard: Number(body.standardPrice || body.standard || 220),
      recliner: Number(body.reclinerPrice || body.recliner || 420),
    };

    const cast = safeParseJSON(body.cast) || [];
    const directors = safeParseJSON(body.directors) || [];
    const producers = safeParseJSON(body.producers) || [];

    const movieName = body.movieName || body.title || "";
    if (!movieName) {
      return res.status(400).json({ success: false, message: "Movie name is required" });
    }

    const doc = new Movie({
      movieName,
      type: body.type || "normal",
      categories,
      poster: posterUrl,
      banner: bannerUrl,
      trailerUrl,
      videoUrl,
      rating: Number(body.rating) || 0,
      votes: Number(body.votes) || 0,
      duration: Number(body.duration) || 120,
      language: body.language || "English",
      certificate: body.certificate || "UA 16+",
      releaseDate: body.releaseDate ? new Date(body.releaseDate) : new Date(),
      slots: slots.length > 0 ? slots : generateDefaultSlots(),
      seatPrices,
      auditorium: body.auditorium || "Audi 1 - Dolby Atmos 4K",
      cast,
      directors,
      producers,
      story: body.story || "",
      latestTrailer: safeParseJSON(body.latestTrailer) || {},
    });

    await doc.save();

    return res.status(201).json({
      success: true,
      message: "Movie created successfully",
      movie: normalizeMovieForOutput(doc),
    });
  } catch (error) {
    console.error("createMovie error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/movies/:id
export const updateMovie = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid movie ID" });
    }

    const body = req.body || {};
    const existing = await Movie.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Movie not found" });
    }

    if (body.movieName) existing.movieName = body.movieName;
    if (body.type) existing.type = body.type;
    if (body.poster) existing.poster = body.poster;
    if (body.banner) existing.banner = body.banner;
    if (body.rating !== undefined) existing.rating = Number(body.rating);
    if (body.duration !== undefined) existing.duration = Number(body.duration);
    if (body.story) existing.story = body.story;
    if (body.categories) {
      existing.categories = safeParseJSON(body.categories) || body.categories;
    }
    if (body.slots) existing.slots = safeParseJSON(body.slots) || body.slots;
    if (body.seatPrices) existing.seatPrices = safeParseJSON(body.seatPrices) || body.seatPrices;

    await existing.save();

    return res.status(200).json({
      success: true,
      message: "Movie updated successfully",
      movie: normalizeMovieForOutput(existing),
    });
  } catch (error) {
    console.error("updateMovie error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/movies/:id
export const deleteMovie = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid movie ID" });
    }

    const movie = await Movie.findById(id);
    if (!movie) {
      return res.status(404).json({ success: false, message: "Movie not found" });
    }

    if (movie.poster) tryUnlinkUploadUrl(movie.poster);
    if (movie.banner) tryUnlinkUploadUrl(movie.banner);

    await Movie.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Movie deleted successfully",
    });
  } catch (error) {
    console.error("deleteMovie error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Helper: generate slots for today and next 5 days
export const generateDefaultSlots = () => {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < 6; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dateStr = d.toISOString().split("T")[0]; // YYYY-MM-DD
    dates.push(dateStr);
  }

  const times = [
    { time: "10:30", ampm: "AM" },
    { time: "01:45", ampm: "PM" },
    { time: "05:15", ampm: "PM" },
    { time: "08:30", ampm: "PM" },
    { time: "11:00", ampm: "PM" },
  ];

  const slots = [];
  dates.forEach((date) => {
    times.forEach((t) => {
      slots.push({ date, time: t.time, ampm: t.ampm });
    });
  });

  return slots;
};

// Seed initial blockbuster movie catalog
export const seedInitialMovies = async (req, res) => {
  try {
    const defaultSlots = generateDefaultSlots();

    const sampleMovies = [
      {
        movieName: "Dune: Part Two",
        type: "featured",
        categories: ["Sci-Fi", "Adventure", "Action"],
        poster: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80",
        banner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80",
        trailerUrl: "https://www.youtube.com/watch?v=Way9Dexny3w",
        rating: 8.6,
        votes: 42800,
        duration: 166,
        language: "English",
        certificate: "PG-13",
        auditorium: "Audi 1 - IMAX with Laser",
        seatPrices: { standard: 280, recliner: 520 },
        story: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the universe, he endeavors to prevent a terrible future only he can foresee.",
        cast: [
          { name: "Timothée Chalamet", role: "Paul Atreides", file: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" },
          { name: "Zendaya", role: "Chani", file: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80" },
          { name: "Rebecca Ferguson", role: "Lady Jessica", file: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80" },
          { name: "Austin Butler", role: "Feyd-Rautha", file: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80" }
        ],
        directors: [{ name: "Denis Villeneuve", role: "Director", file: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80" }],
        slots: defaultSlots,
      },
      {
        movieName: "Oppenheimer",
        type: "featured",
        categories: ["Biography", "Drama", "History"],
        poster: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=800&q=80",
        banner: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80",
        trailerUrl: "https://www.youtube.com/watch?v=uYPbbksJxIg",
        rating: 8.9,
        votes: 68500,
        duration: 180,
        language: "English",
        certificate: "R",
        auditorium: "Audi 2 - 70mm IMAX",
        seatPrices: { standard: 300, recliner: 550 },
        story: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.",
        cast: [
          { name: "Cillian Murphy", role: "J. Robert Oppenheimer", file: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" },
          { name: "Emily Blunt", role: "Katherine Oppenheimer", file: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80" },
          { name: "Matt Damon", role: "Leslie Groves", file: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80" },
          { name: "Robert Downey Jr.", role: "Lewis Strauss", file: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80" }
        ],
        directors: [{ name: "Christopher Nolan", role: "Director", file: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80" }],
        slots: defaultSlots,
      },
      {
        movieName: "Spider-Man: Beyond the Spider-Verse",
        type: "featured",
        categories: ["Animation", "Action", "Adventure"],
        poster: "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=800&q=80",
        banner: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1600&q=80",
        trailerUrl: "https://www.youtube.com/watch?v=cqGjhVJWtEg",
        rating: 9.0,
        votes: 51200,
        duration: 140,
        language: "English",
        certificate: "PG",
        auditorium: "Audi 3 - Dolby Cinema 3D",
        seatPrices: { standard: 260, recliner: 480 },
        story: "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence. Facing an unprecedented threat, Miles must redefine what it means to be a hero.",
        cast: [
          { name: "Shameik Moore", role: "Miles Morales", file: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80" },
          { name: "Hailee Steinfeld", role: "Gwen Stacy", file: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80" },
          { name: "Oscar Isaac", role: "Miguel O'Hara", file: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" }
        ],
        directors: [{ name: "Joaquim Dos Santos", role: "Director", file: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80" }],
        slots: defaultSlots,
      },
      {
        movieName: "Deadpool & Wolverine",
        type: "normal",
        categories: ["Action", "Comedy", "Sci-Fi"],
        poster: "https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=800&q=80",
        banner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80",
        trailerUrl: "https://www.youtube.com/watch?v=73_1biulkYk",
        rating: 8.3,
        votes: 39400,
        duration: 128,
        language: "English",
        certificate: "R",
        auditorium: "Audi 1 - Dolby Atmos 4K",
        seatPrices: { standard: 240, recliner: 450 },
        story: "Wolverine is recovering from his injuries when he crosses paths with the loudmouth Deadpool. They team up to defeat a common enemy in a high-octane multiversal romp.",
        cast: [
          { name: "Ryan Reynolds", role: "Wade Wilson / Deadpool", file: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80" },
          { name: "Hugh Jackman", role: "Logan / Wolverine", file: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" }
        ],
        directors: [{ name: "Shawn Levy", role: "Director", file: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80" }],
        slots: defaultSlots,
      },
      {
        movieName: "Interstellar: 10th Anniversary Re-Release",
        type: "normal",
        categories: ["Sci-Fi", "Drama", "Adventure"],
        poster: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=800&q=80",
        banner: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80",
        trailerUrl: "https://www.youtube.com/watch?v=zSWdZVtXT7E",
        rating: 8.7,
        votes: 89000,
        duration: 169,
        language: "English",
        certificate: "PG-13",
        auditorium: "Audi 2 - 70mm IMAX",
        seatPrices: { standard: 270, recliner: 500 },
        story: "When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot, Joseph Cooper, is tasked to pilot a spacecraft, along with a team of researchers, to find a new planet for humans.",
        cast: [
          { name: "Matthew McConaughey", role: "Cooper", file: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80" },
          { name: "Anne Hathaway", role: "Brand", file: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80" },
          { name: "Jessica Chastain", role: "Murph", file: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80" }
        ],
        directors: [{ name: "Christopher Nolan", role: "Director", file: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" }],
        slots: defaultSlots,
      },
      {
        movieName: "Gladiator II",
        type: "normal",
        categories: ["Action", "Drama", "Adventure"],
        poster: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=800&q=80",
        banner: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1600&q=80",
        trailerUrl: "https://www.youtube.com/watch?v=4rgYUipGJNo",
        rating: 8.1,
        votes: 21500,
        duration: 148,
        language: "English",
        certificate: "R",
        auditorium: "Audi 4 - Laser 4K",
        seatPrices: { standard: 230, recliner: 440 },
        story: "Years after witnessing the death of Maximus at the hands of his uncle, Lucius must enter the Colosseum after the powerful emperors of Rome conquer his home.",
        cast: [
          { name: "Paul Mescal", role: "Lucius", file: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80" },
          { name: "Pedro Pascal", role: "Marcus Acacius", file: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" },
          { name: "Denzel Washington", role: "Macrinus", file: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80" }
        ],
        directors: [{ name: "Ridley Scott", role: "Director", file: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80" }],
        slots: defaultSlots,
      },
      {
        movieName: "Avatar: Fire and Ash",
        type: "releaseSoon",
        categories: ["Action", "Sci-Fi", "Fantasy"],
        poster: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
        banner: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1600&q=80",
        trailerUrl: "https://www.youtube.com/watch?v=d9MyW72ELq0",
        rating: 8.8,
        votes: 12000,
        duration: 190,
        language: "English",
        certificate: "PG-13",
        auditorium: "Audi 1 - IMAX 3D with Laser",
        seatPrices: { standard: 320, recliner: 580 },
        story: "Jake Sully and Neytiri encounter a new, aggressive volcanic clan of Na'vi known as the Ash People on Pandora, testing the bonds of their family and the fate of the moon.",
        cast: [
          { name: "Sam Worthington", role: "Jake Sully", file: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80" },
          { name: "Zoe Saldana", role: "Neytiri", file: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80" }
        ],
        directors: [{ name: "James Cameron", role: "Director", file: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" }],
        slots: defaultSlots,
      },
      {
        movieName: "The Batman: Part II",
        type: "releaseSoon",
        categories: ["Action", "Crime", "Drama"],
        poster: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80",
        banner: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1600&q=80",
        trailerUrl: "https://www.youtube.com/watch?v=mqqft2x_Aa4",
        rating: 8.5,
        votes: 18000,
        duration: 165,
        language: "English",
        certificate: "PG-13",
        auditorium: "Audi 3 - Dolby Cinema",
        seatPrices: { standard: 260, recliner: 490 },
        story: "Bruce Wayne continues his vigilante quest in Gotham City as new underworld powers rise to challenge his definition of justice and vengeance.",
        cast: [
          { name: "Robert Pattinson", role: "Bruce Wayne / Batman", file: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" },
          { name: "Colin Farrell", role: "Oz Cobb / Penguin", file: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80" }
        ],
        directors: [{ name: "Matt Reeves", role: "Director", file: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80" }],
        slots: defaultSlots,
      },
      {
        movieName: "Cyberpunk: Phantom Echo",
        type: "latestTrailer",
        categories: ["Anime", "Sci-Fi", "Action"],
        poster: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
        banner: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1600&q=80",
        trailerUrl: "https://www.youtube.com/watch?v=JtqIas3bYhg",
        rating: 8.9,
        votes: 31000,
        duration: 115,
        language: "Japanese / English",
        certificate: "R",
        auditorium: "Audi 4 - Laser 4K",
        seatPrices: { standard: 210, recliner: 400 },
        story: "In Night City, a street kid trying to survive in a technology and body modification-obsessed city of the future decides to stay alive by becoming an edgerunner.",
        cast: [
          { name: "KENN", role: "David Martinez", file: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80" },
          { name: "Aoi Yuuki", role: "Lucy", file: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80" }
        ],
        directors: [{ name: "Hiroyuki Imaishi", role: "Director", file: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" }],
        slots: defaultSlots,
      }
    ];

    await Movie.deleteMany({});
    const inserted = await Movie.insertMany(sampleMovies);

    if (res) {
      return res.status(200).json({
        success: true,
        message: `Successfully seeded ${inserted.length} blockbuster movies!`,
        count: inserted.length,
      });
    }
    console.log(`Successfully seeded ${inserted.length} blockbuster movies!`);
    return inserted;
  } catch (error) {
    console.error("Seed error:", error);
    if (res) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
};
