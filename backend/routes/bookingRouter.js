import express from "express";
import {
  createBooking,
  getOccupiedSeats,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
} from "../controllers/bookingController.js";
import authMiddleware, { optionalAuthMiddleware, adminOnly } from "../middlewares/auth.js";

const bookingRouter = express.Router();

bookingRouter.get("/occupied", getOccupiedSeats);
bookingRouter.post("/", optionalAuthMiddleware, createBooking);
bookingRouter.get("/my-bookings", optionalAuthMiddleware, getMyBookings);
bookingRouter.get("/all", authMiddleware, adminOnly, getAllBookings);
bookingRouter.get("/:id", getBookingById);
bookingRouter.put("/:id/cancel", optionalAuthMiddleware, cancelBooking);

export default bookingRouter;
