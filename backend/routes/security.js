import express from "express";
import { getSessions, revokeSession, changePassword } from "../controllers/securityController.js";
import authMiddleware from "../middleware/auth.js";
import { apiLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// Apply JWT validation and general rate limits to all security routes
router.use(authMiddleware);
router.use(apiLimiter);

router.get("/sessions", getSessions);
router.delete("/sessions/:id", revokeSession);
router.post("/change-password", changePassword);

export default router;
