import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { promisify } from "util";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const unlinkAsync = promisify(fs.unlink);

const uploadsDir = path.join(__dirname, "../uploads/products");

/**
 * Process and save an image in three formats:
 * - original: high quality, optimized
 * - compressed: medium quality for general use
 * - thumbnail: small size for previews
 *
 * @param {Buffer} buffer - Image buffer from multer
 * @param {string} filename - Base filename (without extension)
 * @returns {Promise<Object>} - Object with paths to all three versions
 */
export async function processImage(buffer, filename) {
  const timestamp = Date.now();
  const baseName = `${filename}_${timestamp}`;

  const paths = {
    original: path.join(uploadsDir, "original", `${baseName}.jpg`),
    compressed: path.join(uploadsDir, "compressed", `${baseName}.jpg`),
    thumbnail: path.join(uploadsDir, "thumbnail", `${baseName}.jpg`),
  };

  const urls = {
    original: `/uploads/products/original/${baseName}.jpg`,
    compressed: `/uploads/products/compressed/${baseName}.jpg`,
    thumbnail: `/uploads/products/thumbnail/${baseName}.jpg`,
  };

  try {
    // Original - high quality
    await sharp(buffer)
      .jpeg({ quality: 95, progressive: true })
      .toFile(paths.original);

    // Compressed - medium quality, max 1200px width
    await sharp(buffer)
      .resize(1200, null, { withoutEnlargement: true, fit: "inside" })
      .jpeg({ quality: 80, progressive: true })
      .toFile(paths.compressed);

    // Thumbnail - small size, max 300px width
    await sharp(buffer)
      .resize(300, 300, { fit: "cover", position: "center" })
      .jpeg({ quality: 75 })
      .toFile(paths.thumbnail);

    return urls;
  } catch (error) {
    // Clean up any partially created files
    for (const filePath of Object.values(paths)) {
      if (fs.existsSync(filePath)) {
        await unlinkAsync(filePath);
      }
    }
    throw error;
  }
}

/**
 * Delete all versions of an image
 * @param {string} url - URL of any version of the image
 */
export async function deleteImage(url) {
  if (!url) return;

  try {
    // Extract filename from URL
    const filename = path.basename(url);

    const paths = [
      path.join(uploadsDir, "original", filename),
      path.join(uploadsDir, "compressed", filename),
      path.join(uploadsDir, "thumbnail", filename),
    ];

    for (const filePath of paths) {
      if (fs.existsSync(filePath)) {
        await unlinkAsync(filePath);
      }
    }
  } catch (error) {
    console.error("Error deleting image:", error);
    // Don't throw - deletion failures shouldn't block operations
  }
}

/**
 * Delete multiple images
 * @param {string[]} urls - Array of image URLs
 */
export async function deleteImages(urls) {
  if (!Array.isArray(urls)) return;

  const deletePromises = urls.map((url) => deleteImage(url));
  await Promise.allSettled(deletePromises);
}
