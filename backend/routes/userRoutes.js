import express from "express";
import { login, registerUser, getMe, updateProfile } from "../controllers/userController.js";
import authMiddleware from "../middlewares/auth.js";

const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", login);
userRouter.get("/me", authMiddleware, getMe);
userRouter.put("/profile", authMiddleware, updateProfile);

export default userRouter;
