import mongoose from "mongoose";
import logger from "./logger.js";

const connectDB = async () => {
  const connUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/securevault";
  
  try {
    mongoose.connection.on("connecting", () => {
      logger.info("Connecting to MongoDB database...");
    });

    mongoose.connection.on("connected", () => {
      logger.info(`MongoDB Connected successfully to database: ${mongoose.connection.name}`);
    });

    mongoose.connection.on("error", (err) => {
      logger.error("MongoDB connection encountered an error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB connection was disconnected.");
    });

    await mongoose.connect(connUri, {
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to connect for 5s before failing
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    });
  } catch (error) {
    logger.error("Failed to connect to MongoDB on startup:", error);
    process.exit(1);
  }
};

export default connectDB;
