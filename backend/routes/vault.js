import express from "express";
import { getEntries, createEntry, updateEntry, deleteEntry, bulkDeleteEntries, exportEntries } from "../controllers/vaultController.js";
import authMiddleware from "../middleware/auth.js";
import { apiLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// Apply JWT validation and general api rate limits to all vault routes
router.use(authMiddleware);
router.use(apiLimiter);

router.get("/entries", getEntries);
router.post("/entries", createEntry);
router.put("/entries/:id", updateEntry);
router.delete("/entries/:id", deleteEntry);

router.post("/entries/bulk-delete", bulkDeleteEntries);
router.get("/entries/export", exportEntries);

export default router;
