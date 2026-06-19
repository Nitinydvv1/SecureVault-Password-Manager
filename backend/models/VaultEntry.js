import mongoose from "mongoose";

const VaultEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: ["login", "card", "note", "identity"],
      required: true
    },
    // The entry title (can be plaintext for fuzzy search indexes)
    name: {
      type: String,
      required: true,
      trim: true
    },
    // AES-GCM encrypted JSON blob of entry metadata
    ciphertext: {
      type: Buffer,
      required: true
    },
    // 12-byte initialization vector
    iv: {
      type: Buffer,
      required: true
    },
    tags: {
      type: [String],
      default: []
    },
    isFavorite: {
      type: Boolean,
      default: false
    },
    lastModified: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

const VaultEntry = mongoose.model("VaultEntry", VaultEntrySchema);
export default VaultEntry;
