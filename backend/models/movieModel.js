import mongoose from "mongoose";

const personSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      default: "",
    },
    file: {
      type: String,
      default: null,
    },
    preview: {
      type: String,
      default: null,
    },
  },
  {
    _id: false,
  }
);

const slotSchema = new mongoose.Schema(
  {
    date: { type: String, default: "" },
    time: { type: String, default: "" },
    ampm: { type: String, enum: ["AM", "PM"], default: "AM" },
  },
  {
    _id: false,
  }
);

const latestTrailerSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true },
    genres: [{ type: String }],
    duration: {
      hours: { type: Number, default: 0 },
      minutes: { type: Number, default: 0 },
    },
    year: { type: Number },
    description: { type: String, trim: true },
    thumbnail: { type: String, trim: true },
    videoId: { type: String, trim: true },
    url: { type: String, trim: true },
    directors: [personSchema],
    producers: [personSchema],
    singers: [personSchema],
  },
  {
    _id: false,
  }
);

const movieSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["normal", "featured", "releaseSoon", "latestTrailer"],
      default: "normal",
    },
    movieName: {
      type: String,
      required: true,
      trim: true,
    },
    categories: [{ type: String }],
    poster: { type: String, trim: true },
    banner: { type: String, trim: true },
    trailerUrl: { type: String, trim: true },
    videoUrl: { type: String, trim: true },
    rating: { type: Number, default: 0 },
    votes: { type: Number, default: 0 },
    duration: { type: Number, default: 120 },
    language: { type: String, default: "English" },
    certificate: { type: String, default: "UA 16+" },
    releaseDate: { type: Date },
    slots: [slotSchema],
    seatPrices: {
      standard: { type: Number, default: 220 },
      recliner: { type: Number, default: 420 },
    },
    auditorium: { type: String, trim: true, default: "Audi 1 - Dolby Atmos" },
    cast: [personSchema],
    directors: [personSchema],
    producers: [personSchema],
    story: { type: String, trim: true },
    latestTrailer: latestTrailerSchema,
  },
  {
    timestamps: true,
  }
);

const Movie = mongoose.models.Movie || mongoose.model("Movie", movieSchema);
export default Movie;
