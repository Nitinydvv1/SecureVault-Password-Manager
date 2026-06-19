import Joi from "joi";
import VaultEntry from "../models/VaultEntry.js";
import logger from "../config/logger.js";

// Joi Input Validations
const entrySchema = Joi.object({
  title: Joi.string().required(), // Maps to name in DB
  category: Joi.string().valid("Login", "Cards", "Notes", "IDs", "login", "card", "note", "identity").required(), // Maps to type in DB
  ciphertext: Joi.array().items(Joi.number().min(0).max(255)).required(),
  iv: Joi.array().items(Joi.number().min(0).max(255)).required(),
  tags: Joi.array().items(Joi.string()).optional(),
  isFavorite: Joi.boolean().optional()
});

const bulkDeleteSchema = Joi.object({
  ids: Joi.array().items(Joi.string().hex().length(24)).min(1).required()
});

// Category Mappers
const mapCategoryToDb = (cat) => {
  const map = {
    Login: "login",
    Cards: "card",
    Notes: "note",
    IDs: "identity",
    login: "login",
    card: "card",
    note: "note",
    identity: "identity"
  };
  return map[cat] || "login";
};

const mapCategoryToClient = (type) => {
  const map = {
    login: "Login",
    card: "Cards",
    note: "Notes",
    identity: "IDs"
  };
  return map[type] || "Login";
};

// Response Formatter (converts DB buffers back to client-friendly JavaScript number arrays)
const formatEntryForClient = (entry) => {
  return {
    id: entry._id,
    title: entry.name,
    category: mapCategoryToClient(entry.type),
    ciphertext: Array.from(entry.ciphertext),
    iv: Array.from(entry.iv),
    tags: entry.tags,
    isFavorite: entry.isFavorite,
    lastModified: entry.lastModified,
    createdAt: entry.createdAt
  };
};

// 1. GET ALL ENTRIES (with pagination and filtering)
export const getEntries = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 1000; // Large limit as default for offline loading
    const skip = (page - 1) * limit;

    const entries = await VaultEntry.find({ userId: req.userId })
      .sort({ isFavorite: -1, updatedAt: -1 })
      .skip(skip)
      .limit(limit);

    const clientEntries = entries.map(formatEntryForClient);
    res.json(clientEntries);
  } catch (err) {
    next(err);
  }
};

// 2. CREATE ENTRY
export const createEntry = async (req, res, next) => {
  try {
    // Validate Joi schema (support flexible layouts since client has optional notes/username/urls)
    const { error, value } = entrySchema.validate(req.body);
    if (error) return next(error);

    const { title, category, ciphertext, iv, tags, isFavorite } = value;

    const newEntry = new VaultEntry({
      userId: req.userId,
      name: title,
      type: mapCategoryToDb(category),
      ciphertext: Buffer.from(ciphertext),
      iv: Buffer.from(iv),
      tags: tags || [],
      isFavorite: isFavorite || false,
      lastModified: new Date()
    });

    await newEntry.save();
    logger.info(`Vault entry created for user ${req.userId}: ID ${newEntry._id}`);

    res.status(201).json(formatEntryForClient(newEntry));
  } catch (err) {
    next(err);
  }
};

// 3. UPDATE ENTRY
export const updateEntry = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error, value } = entrySchema.validate(req.body);
    if (error) return next(error);

    const { title, category, ciphertext, iv, tags, isFavorite } = value;

    const entry = await VaultEntry.findOne({ _id: id, userId: req.userId });
    if (!entry) {
      return res.status(404).json({
        success: false,
        error: { code: "ENTRY_NOT_FOUND", message: "Vault entry not found or unauthorized." }
      });
    }

    // Update fields
    entry.name = title;
    entry.type = mapCategoryToDb(category);
    entry.ciphertext = Buffer.from(ciphertext);
    entry.iv = Buffer.from(iv);
    if (tags !== undefined) entry.tags = tags;
    if (isFavorite !== undefined) entry.isFavorite = isFavorite;
    entry.lastModified = new Date();

    await entry.save();
    logger.info(`Vault entry updated for user ${req.userId}: ID ${entry._id}`);

    res.json(formatEntryForClient(entry));
  } catch (err) {
    next(err);
  }
};

// 4. DELETE ENTRY
export const deleteEntry = async (req, res, next) => {
  try {
    const { id } = req.params;

    const entry = await VaultEntry.findOneAndDelete({ _id: id, userId: req.userId });
    if (!entry) {
      return res.status(404).json({
        success: false,
        error: { code: "ENTRY_NOT_FOUND", message: "Vault entry not found or unauthorized." }
      });
    }

    logger.info(`Vault entry deleted for user ${req.userId}: ID ${id}`);
    res.json({ success: true, message: "Vault entry deleted successfully." });
  } catch (err) {
    next(err);
  }
};

// 5. BULK DELETE ENTRIES
export const bulkDeleteEntries = async (req, res, next) => {
  try {
    const { error, value } = bulkDeleteSchema.validate(req.body);
    if (error) return next(error);

    const { ids } = value;

    const result = await VaultEntry.deleteMany({
      _id: { $in: ids },
      userId: req.userId
    });

    logger.info(`Bulk vault entries deleted for user ${req.userId}: Count ${result.deletedCount}`);
    res.json({
      success: true,
      message: `Successfully deleted ${result.deletedCount} vault entries.`,
      deletedCount: result.deletedCount
    });
  } catch (err) {
    next(err);
  }
};

// 6. EXPORT ALL ENTRIES
export const exportEntries = async (req, res, next) => {
  try {
    // Export raw database representation (with hexadecimal conversions) for portability
    const entries = await VaultEntry.find({ userId: req.userId }).sort({ createdAt: -1 });

    const exported = entries.map((entry) => ({
      id: entry._id,
      title: entry.name,
      category: mapCategoryToClient(entry.type),
      ciphertext: Array.from(entry.ciphertext),
      iv: Array.from(entry.iv),
      tags: entry.tags,
      isFavorite: entry.isFavorite,
      createdAt: entry.createdAt
    }));

    logger.info(`User ${req.userId} exported vault database.`);
    res.json(exported);
  } catch (err) {
    next(err);
  }
};
