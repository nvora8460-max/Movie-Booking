import React from "react";
import { Link } from "react-router-dom";
import { Star, Clock, Play, Ticket } from "lucide-react";

const formatDuration = (mins) => {
  if (!mins) return "2h 00m";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m ? `${m}m` : ""}`;
};

const MovieCard = ({ movie, onWatchTrailer }) => {
  const isComingSoon = movie.type === "releaseSoon";

  return (
    <div className="group relative rounded-2xl glass-card overflow-hidden flex flex-col h-full border border-white/5 hover:border-amber-500/40 transition-all duration-300">
      {/* Poster Image Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-900">
        <Link to={`/movie/${movie._id}`} className="block w-full h-full">
          <img
            src={movie.poster || "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80"}
            alt={movie.movieName}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d14] via-transparent to-black/30 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
          {/* Rating */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-amber-500/30 text-amber-400 text-xs font-bold shadow-lg">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{movie.rating ? movie.rating.toFixed(1) : "8.5"}</span>
          </div>

          {/* Certificate or Tag */}
          <span className="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-md text-[10px] font-bold text-white uppercase tracking-wider">
            {movie.certificate || "UA 16+"}
          </span>
        </div>

        {/* Quick Play Trailer hover button */}
        {movie.trailerUrl && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onWatchTrailer?.(movie);
            }}
            className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-amber-500 text-black flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 transition-all shadow-xl shadow-amber-500/40 z-20"
            title="Watch Official Trailer"
          >
            <Play className="w-5 h-5 fill-black ml-0.5" />
          </button>
        )}

        {/* Format Tag Bottom left */}
        <div className="absolute bottom-3 left-3 z-10">
          <span className="px-2 py-0.5 rounded bg-amber-500/90 text-black text-[10px] font-black uppercase tracking-wider">
            {movie.auditorium?.includes("IMAX") ? "IMAX LASER" : "DOLBY ATMOS"}
          </span>
        </div>
      </div>

      {/* Card Details */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-1">
            <span className="flex items-center gap-1 font-medium">
              <Clock className="w-3 h-3 text-slate-400" />
              {formatDuration(movie.duration)}
            </span>
            <span>•</span>
            <span className="text-slate-300 font-medium">{movie.language || "English"}</span>
          </div>

          <Link to={`/movie/${movie._id}`}>
            <h3 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-1">
              {movie.movieName}
            </h3>
          </Link>

          <div className="flex flex-wrap gap-1.5 mt-2">
            {(movie.categories || ["Action"]).slice(0, 3).map((cat, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-full bg-white/5 border border-white/5 text-[10px] font-medium text-slate-300"
              >
                {cat}
              </span>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 border-t border-white/5 flex items-center gap-2">
          {isComingSoon ? (
            <Link
              to={`/movie/${movie._id}`}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider text-center transition-all flex items-center justify-center gap-1.5"
            >
              <span>View Details</span>
            </Link>
          ) : (
            <Link
              to={`/movie/${movie._id}`}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs uppercase tracking-wider text-center shadow-md shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
            >
              <Ticket className="w-3.5 h-3.5 text-black" />
              <span>Book Tickets</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
