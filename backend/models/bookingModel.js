import mongoose from "mongoose";

const { Schema } = mongoose;

const seatItemSchema = new Schema(
  {
    id: { type: String, required: true }, // e.g. "A1", "D4"
    row: { type: String, required: true },
    number: { type: Number, required: true },
    type: { type: String, enum: ["standard", "recliner"], default: "standard" },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const bookingSchema = new Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      index: true,
    },
    movieId: {
      type: Schema.Types.ObjectId,
      ref: "Movie",
      required: false,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    customer: {
      fullName: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
    },
    movie: {
      id: { type: Schema.Types.ObjectId, ref: "Movie" },
      title: { type: String, default: "" },
      poster: { type: String, default: "" },
      durationMins: { type: Number, default: 0 },
      category: { type: String, default: "" },
      rating: { type: Number, default: 0 },
      certificate: { type: String, default: "UA 16+" },
    },
    showtime: {
      date: { type: String, required: true }, // e.g. "2026-10-23" or "Today, Oct 23"
      time: { type: String, required: true }, // e.g. "07:30"
      ampm: { type: String, default: "PM" },
    },
    auditorium: {
      type: String,
      default: "Audi 1 - Dolby Atmos",
      index: true,
    },
    seats: {
      type: [seatItemSchema],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: "At least one seat is required for booking",
      },
    },
    totalTickets: { type: Number, default: 1 },
    basePrice: { type: Number, default: 0 },
    convenienceFee: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
    currency: { type: String, default: "INR" },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "confirmed",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "paid",
    },
    paymentMethod: { type: String, default: "Online Payment" },
    paymentId: { type: String, default: "" },
    qrCodeData: { type: String, default: "" },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({
  "movie.id": 1,
  "showtime.date": 1,
  "showtime.time": 1,
  status: 1,
});

bookingSchema.index({
  userId: 1,
  createdAt: -1,
});

const Booking = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
export default Booking;