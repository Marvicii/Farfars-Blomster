/**
 * Upload Middleware
 *
 * Configures file upload handling using multer with validation.
 * Stores files in memory for processing (resize, compress, etc.)
 * Validates file types and size limits before storage
 *
 * Features:
 * - Memory storage (processed manually in imageProcessor)
 * - File type validation (JPEG, PNG, WebP only)
 * - File size limit (5MB max)
 * - Auto-creates directory structure for uploads
 */

import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ============================================
// Directory Setup
// ============================================

// Create uploads directory structure if it doesn't exist
const uploadsDir = path.join(__dirname, "../uploads/products");
const dirs = [
  uploadsDir,
  `${uploadsDir}/original`, // Store original full-size images
  `${uploadsDir}/thumbnail`, // Store thumbnail previews
  `${uploadsDir}/compressed`, // Store compressed versions
];

// Ensure all required directories exist
dirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// ============================================
// Multer Configuration
// ============================================

// Use memory storage - we process and save images manually in imageProcessor
const storage = multer.memoryStorage();

/**
 * fileFilter - Validate uploaded file type and extension
 *
 * Allowed formats: JPEG, JPG, PNG, WebP
 * Validates both MIME type and file extension
 *
 * @param {Object} req - Express request object
 * @param {Object} file - Multer file object
 * @param {Function} cb - Callback function (err, accepted)
 */
const fileFilter = (req, file, cb) => {
  // Accepted image formats
  const allowedTypes = /jpeg|jpg|png|webp/;

  // Verify file extension matches allowed types
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );

  // Verify MIME type matches allowed types
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    // Both MIME type and extension valid - accept file
    return cb(null, true);
  } else {
    // File type not allowed
    cb(new Error("Kun billedfiler (jpg, png, webp) er tilladt"));
  }
};

/**
 * upload - Multer middleware instance for file uploads
 *
 * Configuration:
 * - Storage: Memory (for processing flexibility)
 * - Max file size: 5MB
 * - Validation: Image file types only
 *
 * Used in: POST endpoints that accept image uploads
 * Processes: Stored in memory, then processed/saved by imageProcessor middleware
 */
export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter, // Validate file types
});
