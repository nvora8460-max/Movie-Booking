import mongoose from "mongoose";
import Booking from "../models/bookingModel.js";
import Movie from "../models/movieModel.js";

// Check occupied seats for a given movie and showtime
export const getOccupiedSeats = async (req, res) => {
  
  try {
    const { movieId, date, time } = req.query;

    if (!movieId || !date || !time){
      return res.status(400).json({
        success: false,
        message: "movieId, date, and time query parameters are required",
      });
    }

    const bookings = await Booking.find({
      $or: [{ movieId: movieId }, { "movie.id": movieId }],
      "showtime.date": date,
      "showtime.time": time,
      status: { $in: ["confirmed", "pending", "completed"] },
    }).lean();

    const occupiedSeatIds = [];
    bookings.forEach((b) => {
      (b.seats || []).forEach((s) => {
        if (s && s.id) occupiedSeatIds.push(s.id);
      });
    });

    return res.status(200).json({
      success: true,
      movieId,
      date,
      time,
      occupiedSeats: [...new Set(occupiedSeatIds)],
    });
  } catch (error) {
    console.error("getOccupiedSeats error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Create a new booking
export const createBooking = async (req, res) => {
  try {
    const {
      movieId,
      showtime,
      seats,
      customer,
      paymentMethod = "Online Payment",
    } = req.body || {};

    if (!movieId) {
      return res.status(400).json({ success: false, message: "Movie ID is required" });
    }

    if (!showtime || !showtime.date || !showtime.time) {
      return res.status(400).json({ success: false, message: "Valid showtime (date and time) is required" });
    }

    if (!Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ success: false, message: "Please select at least one seat" });
    }

    const movie = await Movie.findById(movieId).lean();
    if (!movie) {
      return res.status(404).json({ success: false, message: "Movie not found" });
    }

    // Double-booking check
    const requestedSeatIds = seats.map((s) => (typeof s === "object" ? s.id : s));
    const existingBookings = await Booking.find({
      $or: [{ movieId: movie._id }, { "movie.id": movie._id }],
      "showtime.date": showtime.date,
      "showtime.time": showtime.time,
      status: { $in: ["confirmed", "pending", "completed"] },
    }).lean();

    const alreadyTaken = [];
    existingBookings.forEach((b) => {
      (b.seats || []).forEach((s) => {
        if (requestedSeatIds.includes(s.id)) {
          alreadyTaken.push(s.id);
        }
      });
    });

    if (alreadyTaken.length > 0) {
      return res.status(409).json({
        success: false,
        message: `Seats ${alreadyTaken.join(", ")} were just booked by someone else. Please choose other seats.`,
        takenSeats: alreadyTaken,
      });
    }

    // Format seat objects with prices
    const seatPrices = movie.seatPrices || { standard: 220, recliner: 420 };
    const formattedSeats = seats.map((item) => {
      if (typeof item === "object" && item.id) {
        const row = item.row || item.id[0];
        const num = item.number || parseInt(item.id.slice(1), 10) || 1;
        const type = item.type || (["E", "F"].includes(row.toUpperCase()) ? "recliner" : "standard");
        const price = item.price || (type === "recliner" ? seatPrices.recliner : seatPrices.standard);
        return { id: item.id, row, number: num, type, price };
      } else {
        const id = String(item).toUpperCase();
        const row = id[0];
        const num = parseInt(id.slice(1), 10) || 1;
        const type = ["E", "F"].includes(row) ? "recliner" : "standard";
        const price = type === "recliner" ? seatPrices.recliner : seatPrices.standard;
        return { id, row, number: num, type, price };
      }
    });

    const basePrice = formattedSeats.reduce((acc, s) => acc + s.price, 0);
    const convenienceFee = formattedSeats.length * 30; // ₹30 per ticket
    const tax = Math.round((basePrice + convenienceFee) * 0.18); // 18% GST
    const amount = basePrice + convenienceFee + tax;

    const uniqueNum = Math.floor(100000 + Math.random() * 900000);
    const bookingId = `MB-${new Date().getFullYear()}-${uniqueNum}`;

    const userId = req.user ? req.user._id : null;
    const resolvedCustomer = {
      fullName: (customer?.fullName || customer?.name || req.user?.fullName || "Guest Customer").trim(),
      email: (customer?.email || req.user?.email || "guest@cinemax.com").trim().toLowerCase(),
      phone: (customer?.phone || req.user?.phone || "").trim(),
    };

    const newBooking = new Booking({
      bookingId,
      movieId: movie._id,
      userId,
      customer: resolvedCustomer,
      movie: {
        id: movie._id,
        title: movie.movieName,
        poster: movie.poster,
        durationMins: movie.duration,
        category: (movie.categories || []).join(", "),
        rating: movie.rating,
        certificate: movie.certificate || "UA 16+",
      },
      showtime: {
        date: showtime.date,
        time: showtime.time,
        ampm: showtime.ampm || "PM",
      },
      auditorium: movie.auditorium || "Audi 1 - Dolby Atmos",
      seats: formattedSeats,
      totalTickets: formattedSeats.length,
      basePrice,
      convenienceFee,
      tax,
      amount,
      currency: "INR",
      status: "confirmed",
      paymentStatus: "paid",
      paymentMethod,
      paymentId: `PAY-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      qrCodeData: `CINEMAX-BOOKING:${bookingId}:${movie.movieName}:${showtime.date}T${showtime.time}:${formattedSeats.map(s => s.id).join(",")}`,
    });

    await newBooking.save();

    return res.status(201).json({
      success: true,
      message: "Ticket booked successfully! Enjoy your movie.",
      booking: newBooking,
    });
  } catch (error) {
    console.error("createBooking error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get current user's bookings
export const getMyBookings = async (req, res) => {
  try {
    const query = {};
    if (req.user) {
      query.$or = [{ userId: req.user._id }, { "customer.email": req.user.email }];
    } else if (req.query.email) {
      query["customer.email"] = req.query.email.toLowerCase().trim();
    } else {
      return res.status(401).json({ success: false, message: "Authentication required to view bookings" });
    }

    const bookings = await Booking.find(query).sort({ createdAt: -1 }).lean();

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("getMyBookings error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get booking details by ID
export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    let booking;

    if (mongoose.Types.ObjectId.isValid(id)) {
      booking = await Booking.findById(id).lean();
    }
    if (!booking) {
      booking = await Booking.findOne({ bookingId: id }).lean();
    }

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    return res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error("getBookingById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Cancel a booking
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findOne({
      $or: [
        mongoose.Types.ObjectId.isValid(id) ? { _id: id } : null,
        { bookingId: id },
      ].filter(Boolean),
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({ success: false, message: "Booking is already cancelled" });
    }

    booking.status = "cancelled";
    booking.paymentStatus = "refunded";
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully. Refund will be processed in 3-5 business days.",
      booking,
    });
  } catch (error) {
    console.error("cancelBooking error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Get all bookings & statistics
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }).lean();
    const totalRevenue = bookings
      .filter((b) => b.status === "confirmed" && b.paymentStatus === "paid")
      .reduce((acc, b) => acc + (b.amount || 0), 0);
    const totalTickets = bookings
      .filter((b) => b.status === "confirmed")
      .reduce((acc, b) => acc + (b.totalTickets || b.seats?.length || 0), 0);

    return res.status(200).json({
      success: true,
      count: bookings.length,
      stats: {
        totalBookings: bookings.length,
        totalTickets,
        totalRevenue,
      },
      bookings,
    });
  } catch (error) {
    console.error("getAllBookings error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
