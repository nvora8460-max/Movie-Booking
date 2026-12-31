import React, { useState, useEffect } from "react";
import { movieApi, bookingApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  ShieldCheck,
  Film,
  Ticket,
  TrendingUp,
  Plus,
  Trash2,
  RefreshCw,
  X,
  Star,
  Users,
} from "lucide-react";

const AdminPanel = () => {
  const { user, isAdmin, showToast } = useAuth();

  const [movies, setMovies] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ totalBookings: 0, totalTickets: 0, totalRevenue: 0 });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Add Movie Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newMovie, setNewMovie] = useState({
    movieName: "",
    categories: "Action, Sci-Fi",
    poster: "",
    banner: "",
    trailerUrl: "",
    rating: 8.5,
    duration: 140,
    standardPrice: 240,
    reclinerPrice: 460,
    auditorium: "Audi 1 - IMAX with Laser",
    story: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [mRes, bRes] = await Promise.all([
        movieApi.getMovies({ limit: 100 }),
        bookingApi.getAllBookings().catch(() => ({ success: false })),
      ]);

      if (mRes.success && mRes.movies) {
        setMovies(mRes.movies);
      }
      if (bRes.success && bRes.bookings) {
        setBookings(bRes.bookings);
        setStats(bRes.stats || { totalBookings: 0, totalTickets: 0, totalRevenue: 0 });
      }
    } catch (err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMovie = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const payload = {
        movieName: newMovie.movieName,
        categories: newMovie.categories.split(",").map((s) => s.trim()),
        poster: newMovie.poster || "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80",
        banner: newMovie.banner || newMovie.poster || "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
        trailerUrl: newMovie.trailerUrl,
        rating: Number(newMovie.rating),
        duration: Number(newMovie.duration),
        seatPrices: {
          standard: Number(newMovie.standardPrice),
          recliner: Number(newMovie.reclinerPrice),
        },
        auditorium: newMovie.auditorium,
        story: newMovie.story,
      };

      const res = await movieApi.createMovie(payload);
      if (res.success) {
        showToast("Movie added to catalog!", "success");
        setIsAddModalOpen(false);
        loadData();
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteMovie = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      const res = await movieApi.deleteMovie(id);
      if (res.success) {
        showToast("Movie deleted", "info");
        setMovies(movies.filter((m) => m._id !== id));
      }
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleSeedMovies = async () => {
    if (!window.confirm("Re-seed sample blockbuster movies catalog? This will reset movie data.")) return;
    setActionLoading(true);
    try {
      const res = await movieApi.seedMovies();
      if (res.success) {
        showToast("Blockbuster movies catalog reset successfully!", "success");
        loadData();
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-white/10 gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            CineSphere Management Console
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Cinema Admin Dashboard</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSeedMovies}
            disabled={actionLoading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 hover:text-white transition-all disabled:opacity-50"
          >
            <RefreshCw className="w-4 h-4 text-amber-400" />
            Re-seed Movies
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add New Movie
          </button>
        </div>
      </div>

      {/* Analytics KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Gross Revenue</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">₹{stats.totalRevenue.toLocaleString()}</div>
          <p className="text-[11px] text-slate-400">From verified online ticket sales</p>
        </div>

        <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Tickets Sold</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{stats.totalTickets}</div>
          <p className="text-[11px] text-slate-400">Total reserved seats across auditoriums</p>
        </div>

        <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Catalog Movies</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Film className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{movies.length}</div>
          <p className="text-[11px] text-slate-400">Active titles showing in multiplex</p>
        </div>
      </div>

      {/* Movies Catalog Management */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-amber-400" />
            Current Movie Catalog ({movies.length})
          </h2>
        </div>

        <div className="overflow-x-auto rounded-3xl glass-panel border border-white/10">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-white/10">
              <tr>
                <th className="p-4">Movie</th>
                <th className="p-4">Auditorium</th>
                <th className="p-4">Categories</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Prices (Std / VIP)</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {movies.map((m) => (
                <tr key={m._id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={m.poster || "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=100&q=80"}
                      alt={m.movieName}
                      className="w-10 h-14 object-cover rounded-lg shrink-0 border border-white/10"
                    />
                    <div>
                      <p className="font-bold text-white text-sm">{m.movieName}</p>
                      <p className="text-slate-400 text-[11px]">{m.duration || 120} Mins • {m.language || "English"}</p>
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-white">{m.auditorium || "Audi 1"}</td>
                  <td className="p-4">{(m.categories || []).join(", ")}</td>
                  <td className="p-4">
                    <span className="flex items-center gap-1 font-bold text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {m.rating || "8.5"}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-white">
                    ₹{m.seatPrices?.standard || 220} / ₹{m.seatPrices?.recliner || 420}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDeleteMovie(m._id, m.movieName)}
                      className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all"
                      title="Delete Movie"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Bookings Table */}
      {bookings.length > 0 && (
        <div className="space-y-4 pt-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Ticket className="w-5 h-5 text-amber-400" />
            Recent Bookings ({bookings.length})
          </h2>

          <div className="overflow-x-auto rounded-3xl glass-panel border border-white/10">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-white/10">
                <tr>
                  <th className="p-4">Booking ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Movie</th>
                  <th className="p-4">Showtime</th>
                  <th className="p-4">Seats</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {bookings.slice(0, 15).map((b) => (
                  <tr key={b._id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 font-mono font-bold text-amber-400">{b.bookingId}</td>
                    <td className="p-4">
                      <p className="font-bold text-white">{b.customer?.fullName || "Guest"}</p>
                      <p className="text-slate-400 text-[11px]">{b.customer?.email}</p>
                    </td>
                    <td className="p-4 font-semibold text-white">{b.movie?.title}</td>
                    <td className="p-4">
                      {b.showtime?.date} • {b.showtime?.time} {b.showtime?.ampm}
                    </td>
                    <td className="p-4 font-bold text-amber-400">
                      {(b.seats || []).map((s) => s.id).join(", ")}
                    </td>
                    <td className="p-4 font-black text-white">₹{b.amount}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          b.status === "confirmed"
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Movie Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-3xl glass-panel shadow-2xl border border-white/10 text-white">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-2xl font-black text-white mb-6">Add New Movie to Catalog</h3>

            <form onSubmit={handleCreateMovie} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Movie Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Blade Runner 2099"
                  value={newMovie.movieName}
                  onChange={(e) => setNewMovie({ ...newMovie, movieName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Categories (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Action, Sci-Fi, Thriller"
                    value={newMovie.categories}
                    onChange={(e) => setNewMovie({ ...newMovie, categories: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Auditorium Spec
                  </label>
                  <input
                    type="text"
                    placeholder="Audi 1 - IMAX Laser 4K"
                    value={newMovie.auditorium}
                    onChange={(e) => setNewMovie({ ...newMovie, auditorium: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Poster Image URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newMovie.poster}
                    onChange={(e) => setNewMovie({ ...newMovie, poster: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Backdrop Banner URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newMovie.banner}
                    onChange={(e) => setNewMovie({ ...newMovie, banner: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Trailer YouTube URL
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={newMovie.trailerUrl}
                  onChange={(e) => setNewMovie({ ...newMovie, trailerUrl: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                    Rating (0-10)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={newMovie.rating}
                    onChange={(e) => setNewMovie({ ...newMovie, rating: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    value={newMovie.duration}
                    onChange={(e) => setNewMovie({ ...newMovie, duration: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                    Std Price (₹)
                  </label>
                  <input
                    type="number"
                    value={newMovie.standardPrice}
                    onChange={(e) => setNewMovie({ ...newMovie, standardPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                    VIP Price (₹)
                  </label>
                  <input
                    type="number"
                    value={newMovie.reclinerPrice}
                    onChange={(e) => setNewMovie({ ...newMovie, reclinerPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Synopsis / Story
                </label>
                <textarea
                  rows={3}
                  placeholder="Plot summary of the film..."
                  value={newMovie.story}
                  onChange={(e) => setNewMovie({ ...newMovie, story: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black uppercase tracking-wider shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  {actionLoading ? "Saving..." : "Add Movie"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
