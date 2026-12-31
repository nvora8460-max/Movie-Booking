import User from "../models/userModels.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_movie_jwt_token_2025_antigravity';
const TOKEN_EXPIRES_IN = "7d";

const emailIsValid = (e) => /\S+@\S+\.\S+/.test(e || '');
const mkToken = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });

export const registerUser = async (req, res) => {
  try {
    const { fullName, name, username, email, phone, birthDate, password } = req.body || {};
    const resolvedName = (fullName || name || "").trim();

    if (!resolvedName) {
      return res.status(400).json({
        success: false,
        message: "Full name is required"
      });
    }

    if (!email || !emailIsValid(email)) {
      return res.status(400).json({
        success: false,
        message: "Valid email address is required"
      });
    }

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long"
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existingByEmail = await User.findOne({ email: cleanEmail });
    if (existingByEmail) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    let resolvedUsername = (username || cleanEmail.split("@")[0]).trim().toLowerCase();
    const existingByUsername = await User.findOne({ username: resolvedUsername });
    if (existingByUsername) {
      resolvedUsername = `${resolvedUsername}_${Math.floor(100 + Math.random() * 900)}`;
    }

    let parsedBirth = null;
    if (birthDate) {
      const dt = new Date(birthDate);
      if (!Number.isNaN(dt.getTime())) {
        parsedBirth = dt;
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // If first user, make admin, else user
    const totalUsers = await User.countDocuments();
    const isFirstUser = totalUsers === 0;

    const newUser = await User.create({
      fullName: resolvedName,
      username: resolvedUsername,
      email: cleanEmail,
      phone: phone ? String(phone).trim() : "",
      birthDate: parsedBirth,
      password: hashedPassword,
      role: isFirstUser ? "admin" : "user",
      isAdmin: isFirstUser,
    });

    const token = mkToken({ id: newUser._id, role: newUser.role });

    const userToReturn = {
      _id: newUser._id,
      fullName: newUser.fullName,
      username: newUser.username,
      email: newUser.email,
      phone: newUser.phone,
      birthDate: newUser.birthDate,
      role: newUser.role,
      isAdmin: newUser.isAdmin,
    };

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: userToReturn,
      token,
    });
  } catch (err) {
    console.error("Register Error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Server error during registration: " + err.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = mkToken({ id: user._id.toString(), role: user.role || "user" });

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      token,
      user: {
        _id: user._id.toString(),
        fullName: user.fullName || user.name || "Movie Lover",
        username: user.username,
        email: user.email,
        phone: user.phone || "",
        role: user.role || (user.isAdmin ? "admin" : "user"),
        isAdmin: user.isAdmin || user.role === "admin",
      },
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error during login: " + error.message,
    });
  }
};

export const getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const user = req.user;
    return res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        fullName: user.fullName || user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        birthDate: user.birthDate,
        role: user.role || (user.isAdmin ? "admin" : "user"),
        isAdmin: user.isAdmin || user.role === "admin",
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const { fullName, phone, birthDate } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (fullName) user.fullName = fullName.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (birthDate) user.birthDate = new Date(birthDate);

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        _id: user._id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        phone: user.phone,
        birthDate: user.birthDate,
        role: user.role,
        isAdmin: user.isAdmin,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};