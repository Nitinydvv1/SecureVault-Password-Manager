import bcrypt from "bcrypt";
import Joi from "joi";
import User from "../models/User.js";
import logger from "../config/logger.js";

// Joi Validation Schemas
const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required(), // Old client-derived auth verifier
  newPassword: Joi.string().min(8).required(), // New client-derived auth verifier
  salt: Joi.string().required() // New PBKDF2 salt
});

// 1. GET ACTIVE SESSIONS
export const getSessions = async (req, res, next) => {
  try {
    const user = req.user;
    
    // Map refresh token list to active session details
    const activeSessions = user.refreshTokens.map((session) => ({
      id: session._id,
      device: session.device,
      createdAt: session.createdAt
    }));

    res.json(activeSessions);
  } catch (err) {
    next(err);
  }
};

// 2. REVOKE SPECIFIC SESSION
export const revokeSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const initialLength = user.refreshTokens.length;
    user.refreshTokens = user.refreshTokens.filter((token) => token._id.toString() !== id);

    if (user.refreshTokens.length === initialLength) {
      return res.status(404).json({
        success: false,
        error: { code: "ENTRY_NOT_FOUND", message: "Session session not found." }
      });
    }

    await user.save();
    logger.info(`Session revoked for user ${user._id}: Session ID ${id}`);

    res.json({ success: true, message: "Session revoked successfully." });
  } catch (err) {
    next(err);
  }
};

// 3. CHANGE PASSWORD (update auth hash & salt verifier)
export const changePassword = async (req, res, next) => {
  try {
    const { error, value } = changePasswordSchema.validate(req.body);
    if (error) return next(error);

    const { oldPassword, newPassword, salt } = value;
    const user = req.user;

    // Verify current verifier matches
    const isMatch = await bcrypt.compare(oldPassword, user.authHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: { code: "AUTH_FAILED", message: "Incorrect master password." }
      });
    }

    // Save new auth hash and salt
    const newAuthHash = await bcrypt.hash(newPassword, 12);
    user.authHash = newAuthHash;
    user.salt = salt;

    // Security best practice: revoke all active sessions on password change
    user.refreshTokens = [];
    
    await user.save();
    logger.info(`Master password / authHash updated successfully for user ${user._id}`);

    res.json({
      success: true,
      message: "Master password updated successfully. All other sessions have been terminated."
    });
  } catch (err) {
    next(err);
  }
};
