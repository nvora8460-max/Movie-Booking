import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { movieApi } from "../services/api";
import MovieCard from "../components/MovieCard";
import TrailerModal from "../components/TrailerModal";
import { Play, Ticket, Sparkles, ChevronRight, ChevronLeft, Star, Film, Flame } from "lucide-react";

const CATEGORIES = ["All", "Action", "Sci-Fi", "Drama", "Animation", "Adventure", "Comedy"];

const Home = () => {
  const [searchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedTrailer, setSelectedTrailer] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);

  const filterParam = searchParams.get("filter");
  const searchParam = searchParams.get("search");

  useEffect(() => {
    fetchMovies();
  }, [searchParam]);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchParam) params.search = searchParam;
      const data = await movieApi.getMovies(params);
      if (data.success && data.movies) {
        setMovies(data.movies);
      }
    } catch (err) {
      console.error("Failed to load movies:", err);
    } finally {
      setLoading(false);
    }
  };

  // Featured movies for hero spotlight carousel
  const featuredMovies = movies.filter((m) => m.type === "featured" || m.rating >= 8.5);
  const currentHero = featuredMovies[heroIndex] || movies[0];

  // Auto advance hero carousel
  useEffect(() => {
    if (featuredMovies.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [featuredMovies.length]);

  // Filtered now showing movies
  const nowShowingMovies = movies.filter((m) => {
    if (filterParam === "releaseSoon") return m.type === "releaseSoon";
    if (m.type === "releaseSoon") return false;
    if (activeCategory === "All") return true;
    return (m.categories || []).some((c) => c.toLowerCase() === activeCategory.toLowerCase());
  });

  const comingSoonMovies = movies.filter((m) => m.type === "releaseSoon");

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Spotlight Carousel */}
      {currentHero && (
        <section className="relative w-full h-[75vh] min-h-[500px] max-h-[750px] overflow-hidden bg-black">
          {/* Hero Backdrop Image */}
          <div className="absolute inset-0">
            <img
              src={currentHero.banner || currentHero.poster}
              alt={currentHero.movieName}
              className="w-full h-full object-cover object-top opacity-50 scale-105 transform transition-all duration-1000 ease-out"
            />
            {/* Cinematic Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090e] via-[#08090e]/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#08090e] via-[#08090e]/80 to-transparent" />
          </div>

          {/* Hero Content Container */}
          <div className="relative max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-16 z-10">
            <div className="max-w-2xl space-y-4 animate-in fade-in slide-in-from-bottom-6 duration-700">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full bg-amber-500 text-black text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-amber-500/30">
                  <Flame className="w-3.5 h-3.5 fill-black" />
                  Spotlight Premiere
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white/20 backdrop-blur-md text-xs font-bold text-white">
                  {currentHero.auditorium || "IMAX Laser 4K"}
                </span>
                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-black/60 border border-amber-500/30 text-amber-400 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{currentHero.rating ? currentHero.rating.toFixed(1) : "9.0"}</span>
                </div>
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white drop-shadow-md">
                {currentHero.movieName}
              </h1>

              {/* Genres & Runtime */}
              <div className="flex items-center gap-3 text-sm text-slate-300 font-medium">
                <span>{(currentHero.categories || []).join(" • ")}</span>
                <span>•</span>
                <span>{currentHero.duration || 150} Mins</span>
                <span>•</span>
                <span className="px-1.5 py-0.5 rounded bg-white/10 text-xs font-bold">
                  {currentHero.certificate || "UA 16+"}
                </span>
              </div>

              {/* Story Excerpt */}
              <p className="text-sm sm:text-base text-slate-300/90 line-clamp-3 leading-relaxed">
                {currentHero.story}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={`/movie/${currentHero._id}`}
                  className="px-8 py-3.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-sm uppercase tracking-wider shadow-xl shadow-amber-500/25 flex items-center gap-2 hover:scale-105 active:scale-95 transition-all"
                >
                  <Ticket className="w-4 h-4" />
                  Book Tickets Now
                </Link>

                {currentHero.trailerUrl && (
                  <button
                    onClick={() => setSelectedTrailer(currentHero)}
                    className="px-6 py-3.5 rounded-full glass-panel hover:bg-white/10 border border-white/20 text-white font-bold text-sm tracking-wide flex items-center gap-2 hover:scale-105 active:scale-95 transition-all"
                  >
                    <Play className="w-4 h-4 text-amber-400 fill-amber-400" />
                    Watch Trailer
                  </button>
                )}
              </div>
            </div>

            {/* Carousel Navigation Indicators */}
            {featuredMovies.length > 1 && (
              <div className="absolute right-4 sm:right-8 bottom-16 flex items-center gap-2 z-20">
                <button
                  onClick={() =>
                    setHeroIndex((prev) => (prev - 1 + featuredMovies.length) % featuredMovies.length)
                  }
                  className="p-2 rounded-full glass-panel hover:bg-white/10 border border-white/10 text-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex gap-1.5 px-2">
                  {featuredMovies.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setHeroIndex(i)}
                      className={`h-1.5 rounded-full transition-all ${
                        heroIndex === i ? "w-8 bg-amber-400" : "w-2 bg-white/30"
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => setHeroIndex((prev) => (prev + 1) % featuredMovies.length)}
                  className="p-2 rounded-full glass-panel hover:bg-white/10 border border-white/10 text-white"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 space-y-16">
        {/* Category Filters Bar */}
        <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <Film className="w-6 h-6 text-amber-400" />
              {filterParam === "releaseSoon" ? "Upcoming Blockbusters" : "Now Showing"}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Select a movie to browse showtimes and reserve luxury seats
            </p>
          </div>

          {/* Genre Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 transition-all ${
                  activeCategory === cat
                    ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20"
                    : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Movies Grid */}
        <section>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div
                  key={i}
                  className="aspect-[2/3] rounded-2xl bg-white/5 animate-pulse border border-white/5"
                />
              ))}
            </div>
          ) : nowShowingMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {nowShowingMovies.map((movie) => (
                <MovieCard
                  key={movie._id}
                  movie={movie}
                  onWatchTrailer={(m) => setSelectedTrailer(m)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 rounded-3xl glass-panel border border-white/10">
              <p className="text-slate-400 text-sm">No movies found matching your current filter.</p>
              <button
                onClick={() => setActiveCategory("All")}
                className="mt-4 px-5 py-2 rounded-full bg-amber-500 text-black text-xs font-bold uppercase tracking-wider"
              >
                Reset Filter
              </button>
            </div>
          )}
        </section>

        {/* Coming Soon Teaser Section */}
        {comingSoonMovies.length > 0 && filterParam !== "releaseSoon" && (
          <section className="pt-8 border-t border-white/10 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  Coming Soon to CineSphere
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Upcoming cinematic releases you won't want to miss
                </p>
              </div>
              <Link
                to="/?filter=releaseSoon"
                className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {comingSoonMovies.slice(0, 4).map((movie) => (
                <MovieCard
                  key={movie._id}
                  movie={movie}
                  onWatchTrailer={(m) => setSelectedTrailer(m)}
                />
              ))}
            </div>
          </section>
        )}

        {/* The CineSphere Difference Promo */}
        <section className="relative rounded-3xl overflow-hidden glass-panel border border-amber-500/20 p-8 sm:p-12">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold uppercase tracking-wider">
              The CineSphere Difference
            </span>
            <h3 className="text-3xl sm:text-4xl font-black text-white">
              Elevate Your Movie Experience
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Every theater features next-generation laser projection, room-shaking Dolby Atmos 360-degree spatial sound, and plush ergonomic power-recliners with heated seats and concierge service.
            </p>
            <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold text-white">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                IMAX with Laser 4K
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                Dolby Cinema Atmos
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                Luxury Heated Recliners
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Trailer Modal */}
      <TrailerModal
        isOpen={Boolean(selectedTrailer)}
        onClose={() => setSelectedTrailer(null)}
        trailerUrl={selectedTrailer?.trailerUrl}
        movieTitle={selectedTrailer?.movieName}
      />
    </div>
  );
};

export default Home;
