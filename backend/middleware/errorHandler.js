import logger from "../config/logger.js";

const errorHandler = (err, req, res, next) => {
  // Structured logging of the error
  logger.error(`${err.name} error on request ${req.method} ${req.url}: ${err.message}`, {
    stack: process.env.NODE_ENV !== "production" ? err.stack : undefined,
    url: req.url,
    method: req.method
  });

  // Handle Joi validation errors
  if (err.isJoi) {
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: err.details.map((detail) => detail.message).join(", ")
      }
    });
  }

  // Handle Mongoose CastError (bad ObjectIds)
  if (err.name === "CastError") {
    return res.status(404).json({
      success: false,
      error: {
        code: "ENTRY_NOT_FOUND",
        message: "Requested item resource was not found."
      }
    });
  }

  // Default error states
  const statusCode = err.status || 500;
  let code = "INTERNAL_ERROR";
  let message = "An internal server error occurred.";

  if (statusCode === 400) code = "VALIDATION_ERROR";
  if (statusCode === 401) code = "AUTH_FAILED";
  if (statusCode === 403) code = "AUTH_FAILED";
  if (statusCode === 404) code = "ENTRY_NOT_FOUND";
  if (statusCode === 429) code = "RATE_LIMITED";

  // If the error explicitly sets a code/message, use it
  if (err.code) code = err.code;
  if (err.message && statusCode !== 500) message = err.message;

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      // Stack trace is only exposed in non-production environments
      stack: process.env.NODE_ENV !== "production" ? err.stack : undefined
    }
  });
};

export default errorHandler;
