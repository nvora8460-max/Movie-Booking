import jwt from "jsonwebtoken";
import User from "../models/userModels.js";

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_movie_jwt_token_2025_antigravity';

export default async function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: "Authorization token required"
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(payload.id).select('-password');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found or token invalid"
            });
        }
        req.user = user;
        next();
    } catch (error) {
        console.error("JWT verification failed:", error.message);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
}

export async function optionalAuthMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next();
    }
    const token = authHeader.split(' ')[1];
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(payload.id).select('-password');
        if (user) {
            req.user = user;
        }
    } catch {
        // Silently continue for optional auth
    }
    next();
}

export async function adminOnly(req, res, next) {
    if (!req.user || (req.user.role !== 'admin' && !req.user.isAdmin)) {
        return res.status(403).json({
            success: false,
            message: "Access forbidden: Admins only"
        });
    }
    next();
}
