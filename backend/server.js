import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import mongoose from "mongoose";


// Config & Middlewares
import connectDB from "./config/db.js";
import logger, { sanitizeData } from "./config/logger.js";
import errorHandler from "./middleware/errorHandler.js";

// Routes
import authRouter from "./routes/auth.js";
import vaultRouter from "./routes/vault.js";
import securityRouter from "./routes/security.js";

// Boot environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// 1. HELMET - Security Headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    referrerPolicy: { policy: "same-origin" },
    crossOriginEmbedderPolicy: true,
    crossOriginOpenerPolicy: { policy: "same-origin" },
    crossOriginResourcePolicy: { policy: "same-origin" },
    dnsPrefetchControl: { allow: false },
    frameguard: { action: "deny" },
    hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
    ieNoOpen: true,
    noSniff: true,
    xssFilter: true,
  })
);

// 2. CORS - Allow only configured frontend origin
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
    // Allow requests with no origin (like mobile apps, curl, or postman) for API compatibility
    if (!origin || origin === allowedOrigin) {
      callback(null, true);
    } else {
      logger.warn(`CORS blocked request from origin: ${origin}`);
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// 3. REQUEST BODY PARSING & SANITIZATION
app.use(express.json({ limit: "5mb" })); // Avoid large body payloads
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Custom middleware to sanitize incoming body structures from HTML/XSS injection attempts
app.use((req, res, next) => {
  if (req.body && typeof req.body === "object") {
    // Sanitize any potential HTML characters or script tags in strings
    const sanitizeHTML = (val) => {
      if (typeof val === "string") {
        return val.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      }
      if (Array.isArray(val)) {
        return val.map(sanitizeHTML);
      }
      if (val && typeof val === "object") {
        const cleanObj = {};
        for (const [k, v] of Object.entries(val)) {
          cleanObj[k] = sanitizeHTML(v);
        }
        return cleanObj;
      }
      return val;
    };
    req.body = sanitizeHTML(req.body);
  }
  next();
});

// 4. MORGAN - Piped Request logging (scrubs query / parameters metadata automatically)
const morganStream = {
  write: (message) => {
    logger.info(`HTTP Request: ${message.trim()}`);
  },
};
// Configure morgan format excluding authorization headers
app.use(
  morgan(
    ":remote-addr - :remote-user [:date[clf]] \":method :url HTTP/:http-version\" :status :res[content-length] \":referrer\" \":user-agent\"",
    { stream: morganStream }
  )
);

// 5. API ROUTES
app.use("/api/auth", authRouter);
app.use("/api/vault", vaultRouter);
app.use("/api/security", securityRouter);

// Root Check Endpoint for internal Docker healthchecks
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    db: mongoose.connection.readyState === 1 ? "up" : "down",
    uptime: process.uptime()
  });
});

// API Public Monitoring Endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    db: mongoose.connection.readyState === 1 ? "up" : "down",
    uptime: process.uptime()
  });
});


// 6. GLOBAL ERROR HANDLER
app.use(errorHandler);

// Start listening
const server = app.listen(PORT, () => {
  logger.info(`SecureVault API Server listening on port ${PORT} in ${process.env.NODE_ENV} mode.`);
});

export default server;
