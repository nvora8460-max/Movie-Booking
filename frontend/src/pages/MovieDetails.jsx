import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { movieApi } from "../services/api";
import TrailerModal from "../components/TrailerModal";
import { Star, Clock, Calendar, Play, Ticket, ArrowLeft, Shield, Sparkles, User } from "lucide-react";

const formatDuration = (mins) => {
  if (!mins) return "2h 00m";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m ? `${m}m` : ""}`;
};

const formatDateLabel = (dateStr) => {
  if (!dateStr) return "Today";
  try {
    const d = new Date(dateStr);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return "Today";
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  } catch {
    return dateStr;
  }
};

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);

  useEffect(() => {
    fetchMovie();
  }, [id]);

  const fetchMovie = async () => {
    setLoading(true);
    try {
      const res = await movieApi.getMovieById(id);
      if (res.success && res.movie) {
        setMovie(res.movie);
        // Default select first available date
        if (res.movie.slots && res.movie.slots.length > 0) {
          const dates = [...new Set(res.movie.slots.map((s) => s.date))];
          setSelectedDate(dates[0]);
          const firstSlot = res.movie.slots.find((s) => s.date === dates[0]);
          setSelectedTimeSlot(firstSlot || null);
        }
      }
    } catch (err) {
      console.error("Failed to load movie details:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
        <h2 className="text-2xl font-bold text-white">Movie Not Found</h2>
        <p className="text-slate-400 text-sm">The movie you are looking for does not exist or was removed.</p>
        <Link
          to="/"
          className="px-6 py-2.5 rounded-full bg-amber-500 text-black font-bold text-xs uppercase tracking-wider"
        >
          Back to Movies
        </Link>
      </div>
    );
  }

  // Extract unique show dates
  const availableDates = [...new Set((movie.slots || []).map((s) => s.date))];

  // Available time slots for selected date
  const availableTimes = (movie.slots || []).filter((s) => s.date === selectedDate);

  const handleProceedToSeats = () => {
    if (!selectedDate || !selectedTimeSlot) return;
    navigate(
      `/seat-selection/${movie._id}?date=${encodeURIComponent(selectedDate)}&time=${encodeURIComponent(
        selectedTimeSlot.time
      )}&ampm=${encodeURIComponent(selectedTimeSlot.ampm || "PM")}`
    );
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Backdrop Hero */}
      <div className="relative w-full h-[55vh] min-h-[420px] max-h-[600px] overflow-hidden bg-black">
        <img
          src={movie.banner || movie.poster}
          alt={movie.movieName}
          className="w-full h-full object-cover object-top opacity-40 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090e] via-[#08090e]/70 to-transparent" />

        {/* Back Link */}
        <div className="absolute top-6 left-4 sm:left-8 z-20">
          <Link
            to="/"
            className="flex items-center gap-2 px-4 py-2 rounded-full glass-panel hover:bg-white/10 text-white text-xs font-bold transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Catalog
          </Link>
        </div>
      </div>

      {/* Main Content Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-40 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Poster Column */}
          <div className="md:col-span-4 lg:col-span-3">
            <div className="aspect-[2/3] w-full rounded-3xl overflow-hidden glass-card shadow-2xl border border-white/15 relative group">
              <img
                src={movie.poster}
                alt={movie.movieName}
                className="w-full h-full object-cover"
              />
              {movie.trailerUrl && (
                <button
                  onClick={() => setIsTrailerOpen(true)}
                  className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-amber-500 text-black flex items-center justify-center shadow-2xl shadow-amber-500/50 hover:scale-110 active:scale-95 transition-all"
                  title="Watch Official Trailer"
                >
                  <Play className="w-6 h-6 fill-black ml-0.5" />
                </button>
              )}
            </div>

            {/* Quick Price Breakdown Card */}
            <div className="mt-4 p-4 rounded-2xl glass-panel border border-white/5 space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-300">
                <span>Standard Seats:</span>
                <span className="font-bold text-white">₹{movie.seatPrices?.standard || 220}</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> VIP Recliners:
                </span>
                <span className="font-bold text-amber-400">₹{movie.seatPrices?.recliner || 420}</span>
              </div>
            </div>
          </div>

          {/* Details & Showtime Picker Column */}
          <div className="md:col-span-8 lg:col-span-9 space-y-8">
            {/* Title & Badges */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-black uppercase tracking-wider">
                  {movie.auditorium || "IMAX Laser 4K"}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white/10 text-xs font-bold text-white">
                  {movie.certificate || "UA 16+"}
                </span>
                <div className="flex items-center gap-1 px-3 py-0.5 rounded-md bg-black/60 border border-amber-500/30 text-amber-400 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{movie.rating ? movie.rating.toFixed(1) : "8.8"} / 10</span>
                  <span className="text-slate-400 font-normal">
                    ({(movie.votes || 34200).toLocaleString()} votes)
                  </span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                {movie.movieName}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300 font-medium">
                <span className="flex items-center gap-1.5 text-white">
                  <Clock className="w-4 h-4 text-amber-400" />
                  {formatDuration(movie.duration)}
                </span>
                <span>•</span>
                <span>{movie.language || "English"}</span>
                <span>•</span>
                <span>{(movie.categories || []).join(", ")}</span>
              </div>
            </div>

            {/* Synopsis */}
            <div className="p-6 rounded-3xl glass-panel border border-white/5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Synopsis & Storyline
              </h3>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {movie.story || "Experience the thrilling cinematic journey on our premium large format screens with unmatched immersion."}
              </p>
            </div>

            {/* Interactive Showtime & Date Picker */}
            <div className="p-6 sm:p-8 rounded-3xl glass-card border border-amber-500/30 space-y-6">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-amber-400" />
                  Select Date & Showtime
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Choose your preferred date and session to reserve seats
                </p>
              </div>

              {/* Date Tabs */}
              <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
                {availableDates.map((dateStr) => (
                  <button
                    key={dateStr}
                    onClick={() => {
                      setSelectedDate(dateStr);
                      const matching = (movie.slots || []).find((s) => s.date === dateStr);
                      setSelectedTimeSlot(matching || null);
                    }}
                    className={`px-5 py-3 rounded-2xl flex flex-col items-center justify-center min-w-[100px] transition-all border ${
                      selectedDate === dateStr
                        ? "bg-amber-500 text-black font-extrabold border-amber-400 shadow-lg shadow-amber-500/25 scale-105"
                        : "bg-white/5 hover:bg-white/10 text-slate-300 border-white/5"
                    }`}
                  >
                    <span className="text-xs font-black uppercase tracking-wider">
                      {formatDateLabel(dateStr)}
                    </span>
                    <span className="text-[11px] opacity-80">{dateStr}</span>
                  </button>
                ))}
              </div>

              {/* Showtime Chips */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Available Sessions ({movie.auditorium || "Audi 1"}):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {availableTimes.map((slot, index) => {
                    const isSelected =
                      selectedTimeSlot?.time === slot.time && selectedTimeSlot?.ampm === slot.ampm;

                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedTimeSlot(slot)}
                        className={`p-3.5 rounded-2xl text-center border transition-all ${
                          isSelected
                            ? "bg-amber-500/20 border-amber-500 text-white shadow-lg shadow-amber-500/20 scale-[1.02]"
                            : "bg-slate-900/60 border-white/10 text-slate-300 hover:border-white/30"
                        }`}
                      >
                        <div className="text-base font-extrabold text-white">
                          {slot.time} <span className="text-xs font-bold">{slot.ampm}</span>
                        </div>
                        <div className="text-[10px] text-amber-400 font-semibold mt-0.5">
                          Dolby Atmos 4K
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CTA Button */}
              <div className="pt-2">
                <button
                  onClick={handleProceedToSeats}
                  disabled={!selectedTimeSlot}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-sm uppercase tracking-wider shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50"
                >
                  <Ticket className="w-5 h-5 text-black" />
                  Select Seats for {selectedTimeSlot?.time} {selectedTimeSlot?.ampm}
                </button>
              </div>
            </div>

            {/* Cast & Crew Section */}
            {movie.cast && movie.cast.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-amber-400" />
                  Top Cast
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {movie.cast.map((actor, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl glass-panel border border-white/5 flex items-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-800 shrink-0 border border-white/10">
                        {actor.preview || actor.file ? (
                          <img
                            src={actor.preview || actor.file}
                            alt={actor.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold text-sm">
                            {actor.name?.[0] || "A"}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{actor.name}</p>
                        <p className="text-[11px] text-amber-400/90 truncate">{actor.role || "Actor"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Trailer Modal */}
      <TrailerModal
        isOpen={isTrailerOpen}
        onClose={() => setIsTrailerOpen(false)}
        trailerUrl={movie.trailerUrl}
        movieTitle={movie.movieName}
      />
    </div>
  );
};

export default MovieDetails;
