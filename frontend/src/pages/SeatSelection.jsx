import React, { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate, Link } from "react-router-dom";
import { movieApi, bookingApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, Ticket, Sparkles, Shield, User, Mail, Phone, Armchair, AlertCircle } from "lucide-react";

// Standard rows A, B, C, D (8 seats each)
// VIP Recliner rows E, F (6 wider seats each)
const STANDARD_ROWS = ["A", "B", "C", "D"];
const RECLINER_ROWS = ["E", "F"];

const SeatSelection = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, showToast } = useAuth();

  const dateParam = searchParams.get("date");
  const timeParam = searchParams.get("time");
  const ampmParam = searchParams.get("ampm") || "PM";

  const [movie, setMovie] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Customer Contact State
  const [customerName, setCustomerName] = useState(user?.fullName || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [paymentMethod, setPaymentMethod] = useState("Credit / Debit Card");

  useEffect(() => {
    if (user) {
      if (!customerName) setCustomerName(user.fullName || user.name || "");
      if (!customerEmail) setCustomerEmail(user.email || "");
      if (!customerPhone) setCustomerPhone(user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const movieRes = await movieApi.getMovieById(id);
        if (movieRes.success && movieRes.movie) {
          setMovie(movieRes.movie);
        }

        if (dateParam && timeParam) {
          const occRes = await bookingApi.getOccupiedSeats(id, dateParam, timeParam);
          if (occRes.success && occRes.occupiedSeats) {
            setOccupiedSeats(occRes.occupiedSeats);
          }
        }
      } catch (err) {
        console.error("Failed to load seat data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, dateParam, timeParam]);

  const standardPrice = movie?.seatPrices?.standard || 220;
  const reclinerPrice = movie?.seatPrices?.recliner || 420;

  const handleSeatClick = (seatId, row, number, isRecliner) => {
    if (occupiedSeats.includes(seatId)) return;

    const existingIndex = selectedSeats.findIndex((s) => s.id === seatId);
    if (existingIndex > -1) {
      // Remove seat
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seatId));
    } else {
      // Max 8 tickets per booking
      if (selectedSeats.length >= 8) {
        showToast("Maximum 8 seats can be selected per booking", "info");
        return;
      }
      const price = isRecliner ? reclinerPrice : standardPrice;
      const type = isRecliner ? "recliner" : "standard";
      setSelectedSeats([...selectedSeats, { id: seatId, row, number, type, price }]);
    }
  };

  // Calculations
  const basePrice = selectedSeats.reduce((acc, s) => acc + s.price, 0);
  const convenienceFee = selectedSeats.length * 30; // ₹30/seat
  const tax = Math.round((basePrice + convenienceFee) * 0.18); // 18% GST
  const grandTotal = basePrice + convenienceFee + tax;

  const handleConfirmBooking = async (e) => {
    e.preventDefault();

    if (selectedSeats.length === 0) {
      showToast("Please select at least one seat to continue", "error");
      return;
    }

    if (!customerEmail || !customerEmail.includes("@")) {
      showToast("Please provide a valid email address for your e-ticket", "error");
      return;
    }

    setBookingLoading(true);

    try {
      const payload = {
        movieId: movie._id,
        showtime: {
          date: dateParam,
          time: timeParam,
          ampm: ampmParam,
        },
        seats: selectedSeats,
        customer: {
          fullName: customerName || "Cinephile Guest",
          email: customerEmail,
          phone: customerPhone,
        },
        paymentMethod,
      };

      const res = await bookingApi.createBooking(payload);
      if (res.success && res.booking) {
        showToast("Booking Confirmed! Generating your ticket...", "success");
        navigate(`/confirmation/${res.booking._id || res.booking.bookingId}`);
      } else {
        throw new Error(res.message || "Booking failed");
      }
    } catch (err) {
      showToast(err.message, "error");
      // If seats were taken, refresh occupied seats
      if (dateParam && timeParam) {
        bookingApi.getOccupiedSeats(id, dateParam, timeParam).then((r) => {
          if (r.success && r.occupiedSeats) setOccupiedSeats(r.occupiedSeats);
        });
      }
    } finally {
      setBookingLoading(false);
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
        <Link
          to="/"
          className="px-6 py-2.5 rounded-full bg-amber-500 text-black font-bold text-xs uppercase"
        >
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-white/10 gap-4">
          <div className="flex items-center gap-4">
            <Link
              to={`/movie/${movie._id}`}
              className="p-2.5 rounded-2xl glass-panel hover:bg-white/10 text-white transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                {movie.movieName}
              </h1>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                <span className="text-amber-400 font-bold">{movie.auditorium || "Audi 1"}</span>
                <span>•</span>
                <span>{dateParam}</span>
                <span>•</span>
                <span className="font-semibold text-white">
                  {timeParam} {ampmParam}
                </span>
              </div>
            </div>
          </div>

          {/* Seat Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5 text-slate-300">
              <div className="w-4 h-4 rounded-md bg-slate-800 border border-white/20" />
              <span>Standard (₹{standardPrice})</span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-300">
              <div className="w-4 h-4 rounded-md bg-amber-500/20 border border-amber-500/50" />
              <span>VIP Recliner (₹{reclinerPrice})</span>
            </div>
            <div className="flex items-center gap-1.5 text-white">
              <div className="w-4 h-4 rounded-md bg-amber-500 border border-amber-400 shadow-sm shadow-amber-500/50" />
              <span>Selected</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500">
              <div className="w-4 h-4 rounded-md bg-slate-900 border border-slate-800 opacity-50" />
              <span>Sold</span>
            </div>
          </div>
        </div>

        {/* Main Grid: Cinema Seat Map & Order Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-start">
          {/* Seat Map Area */}
          <div className="lg:col-span-8 p-6 sm:p-10 rounded-3xl glass-panel border border-white/5 space-y-10">
            {/* Curved Cinema Screen */}
            <div className="py-2">
              <div className="cinema-screen" />
            </div>

            {/* Seats Matrix */}
            <div className="space-y-6 pt-4 max-w-xl mx-auto">
              {/* Standard Rows A, B, C, D */}
              <div className="space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 text-center mb-2">
                  Standard Class • ₹{standardPrice}
                </div>

                {STANDARD_ROWS.map((row) => (
                  <div key={row} className="flex items-center justify-center gap-2 sm:gap-3">
                    {/* Row Label */}
                    <span className="w-5 text-xs font-extrabold text-slate-400 text-center">
                      {row}
                    </span>

                    {/* Left block: seats 1-4 */}
                    <div className="flex gap-1.5 sm:gap-2">
                      {[1, 2, 3, 4].map((num) => {
                        const seatId = `${row}${num}`;
                        const isOccupied = occupiedSeats.includes(seatId);
                        const isSelected = selectedSeats.some((s) => s.id === seatId);

                        return (
                          <button
                            key={seatId}
                            disabled={isOccupied}
                            onClick={() => handleSeatClick(seatId, row, num, false)}
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-[10px] sm:text-xs font-bold transition-all ${
                              isOccupied
                                ? "bg-slate-900/60 border border-white/5 text-slate-600 cursor-not-allowed opacity-40"
                                : isSelected
                                ? "bg-amber-500 text-black border border-amber-300 font-extrabold shadow-lg shadow-amber-500/40 scale-110"
                                : "bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-white/10 hover:border-amber-400/50 hover:scale-105"
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>

                    {/* Aisle Gap */}
                    <div className="w-4 sm:w-6" />

                    {/* Right block: seats 5-8 */}
                    <div className="flex gap-1.5 sm:gap-2">
                      {[5, 6, 7, 8].map((num) => {
                        const seatId = `${row}${num}`;
                        const isOccupied = occupiedSeats.includes(seatId);
                        const isSelected = selectedSeats.some((s) => s.id === seatId);

                        return (
                          <button
                            key={seatId}
                            disabled={isOccupied}
                            onClick={() => handleSeatClick(seatId, row, num, false)}
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-[10px] sm:text-xs font-bold transition-all ${
                              isOccupied
                                ? "bg-slate-900/60 border border-white/5 text-slate-600 cursor-not-allowed opacity-40"
                                : isSelected
                                ? "bg-amber-500 text-black border border-amber-300 font-extrabold shadow-lg shadow-amber-500/40 scale-110"
                                : "bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-white/10 hover:border-amber-400/50 hover:scale-105"
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* VIP Recliner Rows E, F */}
              <div className="space-y-3 pt-6 border-t border-white/10">
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  VIP Heated Luxury Recliners • ₹{reclinerPrice}
                </div>

                {RECLINER_ROWS.map((row) => (
                  <div key={row} className="flex items-center justify-center gap-3">
                    {/* Row Label */}
                    <span className="w-5 text-xs font-extrabold text-amber-400 text-center">
                      {row}
                    </span>

                    {/* Left Recliners 1, 2, 3 */}
                    <div className="flex gap-2.5">
                      {[1, 2, 3].map((num) => {
                        const seatId = `${row}${num}`;
                        const isOccupied = occupiedSeats.includes(seatId);
                        const isSelected = selectedSeats.some((s) => s.id === seatId);

                        return (
                          <button
                            key={seatId}
                            disabled={isOccupied}
                            onClick={() => handleSeatClick(seatId, row, num, true)}
                            className={`w-10 h-9 sm:w-12 sm:h-10 rounded-xl flex items-center justify-center gap-1 text-[11px] font-bold transition-all ${
                              isOccupied
                                ? "bg-slate-900/60 border border-white/5 text-slate-600 cursor-not-allowed opacity-40"
                                : isSelected
                                ? "bg-amber-500 text-black border border-amber-300 font-black shadow-lg shadow-amber-500/40 scale-105"
                                : "bg-amber-950/30 hover:bg-amber-900/40 text-amber-300 border border-amber-500/30 hover:border-amber-400 hover:scale-105"
                            }`}
                          >
                            <Armchair className="w-3.5 h-3.5" />
                            <span>{num}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Recliner Aisle Gap */}
                    <div className="w-6" />

                    {/* Right Recliners 4, 5, 6 */}
                    <div className="flex gap-2.5">
                      {[4, 5, 6].map((num) => {
                        const seatId = `${row}${num}`;
                        const isOccupied = occupiedSeats.includes(seatId);
                        const isSelected = selectedSeats.some((s) => s.id === seatId);

                        return (
                          <button
                            key={seatId}
                            disabled={isOccupied}
                            onClick={() => handleSeatClick(seatId, row, num, true)}
                            className={`w-10 h-9 sm:w-12 sm:h-10 rounded-xl flex items-center justify-center gap-1 text-[11px] font-bold transition-all ${
                              isOccupied
                                ? "bg-slate-900/60 border border-white/5 text-slate-600 cursor-not-allowed opacity-40"
                                : isSelected
                                ? "bg-amber-500 text-black border border-amber-300 font-black shadow-lg shadow-amber-500/40 scale-105"
                                : "bg-amber-950/30 hover:bg-amber-900/40 text-amber-300 border border-amber-500/30 hover:border-amber-400 hover:scale-105"
                            }`}
                          >
                            <Armchair className="w-3.5 h-3.5" />
                            <span>{num}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary & Checkout Sidebar */}
          <div className="lg:col-span-4 p-6 sm:p-8 rounded-3xl glass-card border border-amber-500/30 space-y-6">
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <Ticket className="w-5 h-5 text-amber-400" />
              Booking Summary
            </h3>

            {/* Selected Seats Badges */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Selected Seats ({selectedSeats.length}):
              </span>
              {selectedSeats.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {selectedSeats.map((s) => (
                    <span
                      key={s.id}
                      className="px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-extrabold flex items-center gap-1.5"
                    >
                      <span>{s.id}</span>
                      <span className="text-[10px] text-amber-400/80">
                        ({s.type === "recliner" ? "VIP" : "Std"})
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No seats selected yet</p>
              )}
            </div>

            {/* Contact Details Form */}
            <form onSubmit={handleConfirmBooking} className="space-y-4 pt-2 border-t border-white/10">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Ticket Recipient Details:
              </span>

              <div>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="Email Address (for e-ticket)"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    placeholder="Phone Number (SMS confirmation)"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                  Payment Method:
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Instant Card Checkout">Instant Card Checkout (Demo Verified)</option>
                  <option value="UPI / QR Code">UPI (GPay / PhonePe / Paytm)</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Apple Pay / Google Wallet">Apple Pay / Google Wallet</option>
                </select>
              </div>

              {/* Price Breakdown */}
              <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Tickets Subtotal:</span>
                  <span className="font-bold text-white">₹{basePrice}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Convenience Fee (₹30 × {selectedSeats.length}):</span>
                  <span>₹{convenienceFee}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Integrated GST (18%):</span>
                  <span>₹{tax}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-amber-400 pt-2 border-t border-white/10">
                  <span>Total Payable:</span>
                  <span className="text-base text-white font-extrabold">₹{grandTotal}</span>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={selectedSeats.length === 0 || bookingLoading}
                className="w-full mt-4 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-sm uppercase tracking-wider shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-40"
              >
                {bookingLoading ? (
                  <span>Reserving Seats...</span>
                ) : (
                  <>
                    <Ticket className="w-4 h-4 text-black" />
                    <span>Pay ₹{grandTotal} & Confirm</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatSelection;
