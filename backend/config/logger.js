import winston from "winston";

const sensitiveKeys = [
  "password", "authHash", "token", "accessToken", "refreshToken",
  "ciphertext", "iv", "twoFactorSecret", "salt"
];

// Recursive sanitizer to scrub sensitive data from logged objects
export const sanitizeData = (data) => {
  if (!data) return data;
  if (typeof data !== "object") return data;

  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item));
  }

  const cleanData = {};
  for (const [key, val] of Object.entries(data)) {
    if (sensitiveKeys.includes(key)) {
      cleanData[key] = "[REDACTED_SECURITY_SENSITIVE]";
    } else if (typeof val === "object") {
      cleanData[key] = sanitizeData(val);
    } else {
      cleanData[key] = val;
    }
  }
  return cleanData;
};

// Winston custom format that sanitizes metadata
const sanitizeFormat = winston.format((info) => {
  const sanitizedMeta = sanitizeData(info.metadata);
  info.metadata = sanitizedMeta;
  return info;
});

const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.metadata({ fillExcept: ["message", "level", "timestamp"] }),
    sanitizeFormat(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" })
  ]
});

// If not in production, log to console with clean formatting
if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ level, message, timestamp, metadata }) => {
          let metaStr = "";
          if (metadata && Object.keys(metadata).length > 0) {
            metaStr = ` | meta: ${JSON.stringify(metadata)}`;
          }
          return `[${timestamp}] ${level}: ${message}${metaStr}`;
        })
      )
    })
  );
}

export default logger;
