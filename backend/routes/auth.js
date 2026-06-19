import express from "express";
import { register, login, refresh, logout, getSalt, setup2FA, verify2FA } from "../controllers/authController.js";
import { authLimiter } from "../middleware/rateLimiter.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// Pre-login PBKDF2 salt retrieval
router.get("/salt/:email", authLimiter, getSalt);

// Core Auth Routes (protected by rate limiting)
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

// Session Rotation & Logout
router.post("/refresh", refresh);
router.post("/logout", logout);

// Two-Factor Authentication (requires valid JWT access token)
router.post("/2fa/setup", authMiddleware, setup2FA);
router.post("/2fa/verify", authMiddleware, verify2FA);

export default router;
