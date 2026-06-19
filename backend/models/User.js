import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    // Bcrypt hash of the client-derived auth verifier (never the master password)
    authHash: {
      type: String,
      required: true
    },
    // The PBKDF2 salt generated at registration, sent to client before login
    salt: {
      type: String,
      required: true
    },
    // Optional: encrypted vault key for recovery
    encryptedKey: {
      type: String
    },
    // TOTP secret (encrypted)
    twoFactorSecret: {
      type: String
    },
    lastLoginAt: {
      type: Date
    },
    failedAttempts: {
      type: Number,
      default: 0
    },
    lockedUntil: {
      type: Date
    },
    refreshTokens: [
      {
        token: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
        device: { type: String }
      }
    ]
  },
  {
    timestamps: true
  }
);

// Method to verify if a user's account is currently locked out
UserSchema.methods.isLocked = function () {
  return !!(this.lockedUntil && this.lockedUntil > Date.now());
};

const User = mongoose.model("User", UserSchema);
export default User;
