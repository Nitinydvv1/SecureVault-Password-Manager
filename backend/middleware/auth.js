import jwt from "jsonwebtoken";
import User from "../models/User.js";
import logger from "../config/logger.js";

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: {
        code: "AUTH_FAILED",
        message: "No token provided. Authorization denied."
      }
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    
    // Fetch user from database
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: "AUTH_FAILED",
          message: "User session not found."
        }
      });
    }

    // Check account lockout status
    if (user.isLocked()) {
      return res.status(403).json({
        success: false,
        error: {
          code: "AUTH_FAILED",
          message: `Account is temporarily locked. Try again after ${new Date(user.lockedUntil).toLocaleTimeString()}.`
        }
      });
    }

    // Attach user information to request
    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    logger.warn(`JWT validation failed: ${error.message}`);
    
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        error: {
          code: "AUTH_FAILED",
          message: "Access token has expired."
        }
      });
    }

    return res.status(401).json({
      success: false,
      error: {
        code: "AUTH_FAILED",
        message: "Invalid token. Authorization denied."
      }
    });
  }
};

export default authMiddleware;
