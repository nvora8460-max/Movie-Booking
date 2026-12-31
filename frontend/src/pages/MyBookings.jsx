import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { bookingApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Ticket, Calendar, Clock, MapPin, AlertTriangle, ArrowRight, Search, CheckCircle2, XCircle } from "lucide-react";

const MyBookings = () => {
  const { user, isAuthenticated, openAuthModal, showToast } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [emailQuery, setEmailQuery] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const fetchBookings = async (customEmail = "") => {
    setLoading(true);
    try {
      const emailToUse = customEmail || user?.email || "";
      if (!isAuthenticated && !emailToUse) {
        setLoading(false);
        return;
      }
      const res = await bookingApi.getMyBookings(emailToUse);
      if (res.success && res.bookings) {
        setBookings(res.bookings);
      }
    } catch (err) {
      console.error("Failed to load user bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking? A refund will be initiated.")) {
      return;
    }

    setCancellingId(id);
    try {
      const res = await bookingApi.cancelBooking(id);
      if (res.success) {
        showToast("Booking cancelled successfully. Refund initiated.", "info");
        // Update local state
        setBookings((prev) =>
          prev.map((b) => (b._id === id || b.bookingId === id ? { ...b, status: "cancelled", paymentStatus: "refunded" } : b))
        );
      } else {
        throw new Error(res.message || "Cancellation failed");
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-white/10 gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Ticket className="w-8 h-8 text-amber-400" />
            My Booked Tickets
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Access your active cinema reservations and past booking history
          </p>
        </div>

        {/* Email Lookup for Guest users */}
        {!isAuthenticated && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchBookings(emailQuery);
            }}
            className="flex items-center gap-2 w-full sm:w-auto"
          >
            <input
              type="email"
              required
              placeholder="Find by booking email..."
              value={emailQuery}
              onChange={(e) => setEmailQuery(e.target.value)}
              className="px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
            >
              Search
            </button>
          </form>
        )}
      </div>

      {/* Auth Prompt if not logged in */}
      {!isAuthenticated && (
        <div className="p-4 rounded-2xl glass-panel border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-slate-300">
            Sign in to automatically sync all your tickets and reservations across devices.
          </p>
          <button
            onClick={() => openAuthModal("login")}
            className="px-5 py-2 rounded-full bg-amber-500 text-black font-extrabold uppercase tracking-wider shrink-0"
          >
            Sign In / Register
          </button>
        </div>
      )}

      {/* Bookings List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-3xl bg-white/5 animate-pulse border border-white/5" />
          ))}
        </div>
      ) : bookings.length > 0 ? (
        <div className="space-y-6">
          {bookings.map((booking) => {
            const isCancelled = booking.status === "cancelled";
            const movie = booking.movie || {};
            const showtime = booking.showtime || {};
            const seats = booking.seats || [];

            return (
              <div
                key={booking._id}
                className={`rounded-3xl glass-card overflow-hidden border transition-all ${
                  isCancelled
                    ? "border-rose-500/20 bg-rose-950/10 opacity-75"
                    : "border-white/10 hover:border-amber-500/40"
                }`}
              >
                <div className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  {/* Left: Poster + Info */}
                  <div className="flex items-center gap-5">
                    <div className="w-20 sm:w-24 aspect-[2/3] rounded-2xl overflow-hidden bg-slate-800 shrink-0 border border-white/10">
                      <img
                        src={movie.poster || "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=300&q=80"}
                        alt={movie.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            isCancelled
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          {isCancelled ? "Cancelled & Refunded" : "Confirmed"}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          #{booking.bookingId}
                        </span>
                      </div>

                      <h2 className="text-xl font-black text-white">{movie.title}</h2>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-amber-400" />
                          {showtime.date}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-semibold text-white">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          {showtime.time} {showtime.ampm || "PM"}
                        </span>
                        <span>•</span>
                        <span className="text-slate-400">{booking.auditorium}</span>
                      </div>

                      {/* Seats badges */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {seats.map((s, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-0.5 rounded-md bg-white/10 text-white font-bold text-xs"
                          >
                            Seat {s.id}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: Price & Actions */}
                  <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-white/5">
                    <div className="text-left md:text-right">
                      <span className="text-[11px] text-slate-400 block">Total Paid:</span>
                      <span className="text-lg font-black text-white">
                        ₹{booking.amount}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/confirmation/${booking._id || booking.bookingId}`}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all"
                      >
                        View Pass
                      </Link>

                      {!isCancelled && (
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          disabled={cancellingId === booking._id}
                          className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-all disabled:opacity-50"
                        >
                          {cancellingId === booking._id ? "Cancelling..." : "Cancel"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 rounded-3xl glass-panel border border-white/10 space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 text-slate-400 mb-2">
            <Ticket className="w-8 h-8 text-amber-500" />
          </div>
          <h3 className="text-xl font-bold text-white">No Tickets Booked Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Ready for your next movie night? Browse our top blockbusters and reserve luxury recliner seats now.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20"
            >
              Explore Now Showing Movies
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
