import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { bookingApi } from "../services/api";
import confetti from "canvas-confetti";
import { CheckCircle2, Ticket, Printer, ArrowRight, Calendar, Clock, MapPin, Sparkles, QrCode } from "lucide-react";

const BookingConfirmation = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Launch celebratory confetti burst
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#f59e0b", "#fbbf24", "#d97706", "#ffffff"],
    });

    const fetchBooking = async () => {
      setLoading(true);
      try {
        const res = await bookingApi.getBookingById(id);
        if (res.success && res.booking) {
          setBooking(res.booking);
        }
      } catch (err) {
        console.error("Failed to fetch booking details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
        <h2 className="text-2xl font-bold text-white">Booking Not Found</h2>
        <Link
          to="/"
          className="px-6 py-2.5 rounded-full bg-amber-500 text-black font-bold text-xs uppercase"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const movie = booking.movie || {};
  const showtime = booking.showtime || {};
  const seats = booking.seats || [];

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
      {/* Celebration Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-xl shadow-emerald-500/10 mb-2">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Booking Confirmed!
        </h1>
        <p className="text-slate-300 text-sm max-w-md mx-auto">
          Your reservation is verified. We've sent your digital ticket receipt to{" "}
          <span className="text-amber-400 font-semibold">{booking.customer?.email}</span>.
        </p>
      </div>

      {/* Digital Ticket Card */}
      <div className="relative rounded-3xl overflow-hidden glass-card border-2 border-amber-500/40 shadow-2xl bg-[#0e111a] text-white">
        {/* Top cinema header */}
        <div className="p-6 bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-transparent border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-black font-black">
              <Ticket className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-black tracking-wider uppercase text-amber-400">
                CINESPHERE LUXURY PASS
              </span>
              <p className="text-[11px] text-slate-400">Official Electronic Admission Pass</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            Confirmed & Paid
          </span>
        </div>

        {/* Ticket Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Movie Thumbnail & Title */}
          <div className="md:col-span-4 flex items-center gap-4 md:flex-col md:items-start">
            <div className="w-24 sm:w-32 aspect-[2/3] rounded-2xl overflow-hidden bg-slate-800 shrink-0 border border-white/10 shadow-lg">
              <img
                src={movie.poster || "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=300&q=80"}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-black text-white">{movie.title}</h2>
              <p className="text-xs text-amber-400 font-bold">{movie.category}</p>
              <p className="text-xs text-slate-400">Runtime: {movie.durationMins || 150} Mins</p>
            </div>
          </div>

          {/* Ticket Information Details */}
          <div className="md:col-span-8 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-amber-400" /> Date
                </span>
                <p className="text-sm font-bold text-white">{showtime.date}</p>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" /> Showtime
                </span>
                <p className="text-sm font-bold text-white">
                  {showtime.time} {showtime.ampm || "PM"}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-amber-400" /> Auditorium
                </span>
                <p className="text-sm font-bold text-white truncate">
                  {booking.auditorium || "Audi 1 - IMAX"}
                </p>
              </div>
            </div>

            {/* Reserved Seats List */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Reserved Seats ({seats.length} Tickets):
              </span>
              <div className="flex flex-wrap gap-2">
                {seats.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-black font-extrabold text-sm shadow-md shadow-amber-500/20"
                  >
                    Seat {s.id} {s.type === "recliner" ? "★ VIP" : ""}
                  </span>
                ))}
              </div>
            </div>

            {/* Booking Reference & Total */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10 text-xs">
              <div>
                <span className="text-slate-400 block">Booking Reference:</span>
                <span className="font-mono text-sm font-bold text-amber-400 tracking-wider">
                  {booking.bookingId}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block">Total Amount Paid:</span>
                <span className="text-base font-black text-white">
                  ₹{booking.amount} ({booking.currency})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Ticket Perforation Tear line effect */}
        <div className="relative border-t-2 border-dashed border-white/20 py-4 px-6 sm:px-8 bg-black/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
              <QrCode className="w-full h-full text-black" />
            </div>
            <div className="text-xs">
              <p className="font-bold text-white">Scan at theater admission turnstile</p>
              <p className="text-slate-400">Valid only for the scheduled date and time</p>
            </div>
          </div>
          <span className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">
            {booking.paymentId || "PAY-ONLINE-VERIFIED"}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <button
          onClick={handlePrint}
          className="w-full sm:w-auto px-6 py-3 rounded-full glass-panel hover:bg-white/10 border border-white/20 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
        >
          <Printer className="w-4 h-4 text-amber-400" />
          Print / Save Ticket
        </button>

        <Link
          to="/my-bookings"
          className="w-full sm:w-auto px-8 py-3 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
        >
          <span>View All My Tickets</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default BookingConfirmation;
