/**
 * Store Information Controller
 *
 * Manages store metadata including contact information, hours, images, and social media.
 * Handles public store info retrieval and admin updates.
 *
 * Main Features:
 * - Store contact info (phone, email, address)
 * - Opening hours management
 * - Store image uploads and updates
 * - Social media links
 * - Facebook posts integration
 *
 * API Endpoints:
 * - GET /basic: Fetch basic store information
 * - GET /social-medias: Fetch social media links
 * - GET /facebook-posts: Fetch latest Facebook posts
 * - PUT /: Update store information (admin)
 * - POST /upload-store-image: Upload store image (admin)
 */

import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { repositories } from "../utils/repository.js";
import {
  isValidEmail,
  isValidContent,
  sanitizeHTML,
} from "../utils/validation.js";
import { authenticate } from "../middleware/authMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// ============================================
// Multer Configuration for Image Uploads
// ============================================

/**
 * Multer storage configuration for store image uploads
 * Stores images in uploads/img directory with standard naming
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads/img");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `store_image${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// ============================================
// GET /basic
// ============================================

/**
 * Fetch basic public store information
 *
 * Returns:
 * - Store name, description
 * - Address and contact info
 * - Opening hours
 * - Store image URL
 *
 * Access: Public (no authentication required)
 */
router.get("/basic", async (req, res) => {
  try {
    const storeInfo = await repositories.StoreInformation().find({
      select: [
        "store_name",
        "description",
        "address",
        "city",
        "postal_code",
        "country",
        "phone",
        "email",
        "opening_hours",
        "store_image_url",
      ],
    });
    res.json(storeInfo);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch store information" });
  }
});

// ============================================
// GET /social-medias
// ============================================

/**
 * Fetch store social media links
 *
 * Returns object with available social media URLs:
 * - facebook_url
 * - instagram_url
 * - tiktok_url
 * - twitter_url
 *
 * Access: Public (no authentication required)
 */
router.get("/social-medias", async (req, res) => {
  try {
    // Try to fetch with all columns, fallback if tiktok_url doesn't exist
    let socialMedias;
    try {
      socialMedias = await repositories.StoreInformation().find({
        select: ["facebook_url", "instagram_url", "tiktok_url", "twitter_url"],
      });
    } catch (err) {
      // If tiktok_url column doesn't exist, fetch without it
      console.warn(
        "tiktok_url column may not exist, fetching without it:",
        err.message
      );
      socialMedias = await repositories.StoreInformation().find({
        select: ["facebook_url", "instagram_url", "twitter_url"],
      });
    }

    // Filter out null/undefined values from each record
    const filteredSocialMedias = socialMedias.map((item) => {
      const filtered = {};
      if (item.facebook_url) filtered.facebook_url = item.facebook_url;
      if (item.instagram_url) filtered.instagram_url = item.instagram_url;
      if (item.tiktok_url) filtered.tiktok_url = item.tiktok_url;
      if (item.twitter_url) filtered.twitter_url = item.twitter_url;
      return filtered;
    });

    res.json(filteredSocialMedias);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch social medias" });
  }
});

// ============================================
// GET /facebook-posts
// ============================================

/**
 * Fetch latest Facebook posts
 *
 * Returns: Array of latest Facebook posts
 * Access: Public (no authentication required)
 */
router.get("/facebook-posts", async (req, res) => {
  try {
    const FACEBOOK_PAGE_ID = "100094625834548";
    const FACEBOOK_ACCESS_TOKEN = process.env.FACEBOOK_ACCESS_TOKEN;

    // If no token, return mock data for demo purposes
    if (!FACEBOOK_ACCESS_TOKEN) {
      return res.json({
        success: true,
        posts: [
          {
            id: "mock_1",
            message:
              "🌸 Ny uges tilbud! Friske tulipaner i mange farver. Kom forbi butikken og se vores store udvalg af forårsblomster. Vi glæder os til at se jer!",
            createdTime: new Date(
              Date.now() - 2 * 24 * 60 * 60 * 1000
            ).toISOString(), // 2 days ago
            permaLink:
              "https://www.facebook.com/profile.php?id=100094625834548",
            picture:
              "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=800&h=600&fit=crop",
            type: "photo",
          },
        ],
      });
    }

    const url = `https://graph.facebook.com/v18.0/${FACEBOOK_PAGE_ID}/posts?fields=id,message,created_time,permalink_url,picture,type&limit=2&access_token=${FACEBOOK_ACCESS_TOKEN}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return res.status(400).json({
        error: "Failed to fetch Facebook posts",
        details: data.error.message,
      });
    }

    // Format the posts
    const posts = (data.data || []).map((post) => ({
      id: post.id,
      message: post.message || "",
      createdTime: post.created_time,
      permaLink: post.permalink_url,
      picture: post.picture,
      type: post.type,
    }));

    res.json({
      success: true,
      posts: posts,
    });
  } catch (error) {
    console.error("Error fetching Facebook posts:", error);
    res.status(500).json({
      error: "Internal server error",
      message: error.message,
    });
  }
});

// update store information (admin only)
router.put(
  "/update",
  authenticate,
  upload.single("image"),
  async (req, res) => {
    try {
      // Check if user is admin
      if (req.user.role !== "admin") {
        return res
          .status(403)
          .json({ error: "Only admins can update store information" });
      }

      const { phone, email, address, opening_hours } = req.body;

      // Parse opening_hours if it's a string
      let parsedOpeningHours = opening_hours;
      if (typeof opening_hours === "string") {
        try {
          parsedOpeningHours = JSON.parse(opening_hours);
        } catch (e) {
          // If parsing fails, keep it as string
        }
      }

      // Validate input
      if (!phone && !email && !address && !parsedOpeningHours && !req.file) {
        return res
          .status(400)
          .json({ error: "At least one field must be provided" });
      }

      const storeInfoRepo = repositories.StoreInformation();
      const storeInfo = await storeInfoRepo.find();

      if (!storeInfo || storeInfo.length === 0) {
        return res.status(404).json({ error: "Store information not found" });
      }

      // Build update object
      const updateData = {
        ...storeInfo[0],
        ...(phone && { phone }),
        ...(email && { email }),
        ...(address && { address }),
        ...(parsedOpeningHours && { opening_hours: parsedOpeningHours }),
      };

      // If an image was uploaded, delete old image and add new URL
      if (req.file) {
        // Delete old image if it exists
        if (storeInfo[0].store_image_url) {
          const oldImagePath = path.join(
            __dirname,
            "..",
            storeInfo[0].store_image_url
          );
          if (fs.existsSync(oldImagePath)) {
            try {
              fs.unlinkSync(oldImagePath);
            } catch (unlinkErr) {
              console.error("Failed to delete old image:", unlinkErr);
            }
          }
        }

        const imageUrl = `/uploads/img/${req.file.filename}`;
        updateData.store_image_url = imageUrl;
      }

      // Update the first store information record
      const updated = await storeInfoRepo.save(updateData);

      return res.json({ message: "Store information updated", data: updated });
    } catch (err) {
      return res
        .status(500)
        .json({ error: err.message || "Failed to update store information" });
    }
  }
);

// POST /api/contact - Submit a contact form
router.post("/contact", async (req, res) => {
  try {
    const { email, title, contents } = req.body;

    // Validate email field
    if (!email) {
      return res.status(400).json({ error: "Email er påkrævet" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Ugyldig email format" });
    }

    // Validate title field
    if (!title || !isValidContent(title)) {
      return res.status(400).json({ error: "Titel er påkrævet" });
    }

    if (title.length > 200) {
      return res
        .status(400)
        .json({ error: "Titel må ikke være længere end 200 tegn" });
    }

    // Validate contents field
    if (!contents || !isValidContent(contents)) {
      return res.status(400).json({ error: "Besked indhold er påkrævet" });
    }

    if (contents.length > 5000) {
      return res
        .status(400)
        .json({ error: "Besked må ikke være længere end 5000 tegn" });
    }

    // Check for URL patterns in contents (block spam)
    const urlPattern = /(http|https|ftp):\/\/[^\s]+/gi;
    if (urlPattern.test(contents)) {
      return res.status(400).json({
        error: "Linke er ikke tilladt i besked indhold",
      });
    }

    // Sanitize HTML from title and contents to prevent XSS
    const sanitizedTitle = sanitizeHTML(title);
    const sanitizedContents = sanitizeHTML(contents);

    // TODO: Log the contact form submission or save to database
    // Example (when database schema is ready):
    // const contact = await AppDataSource.getRepository("Contact").save({
    //   email,
    //   title: sanitizedTitle,
    //   contents: sanitizedContents,
    //   createdAt: new Date(),
    // });

    // TODO: Send email notification to store admin
    // Example (when email service is set up):
    // await sendEmailNotification(email, sanitizedTitle, sanitizedContents);

    return res.status(200).json({
      message: "Din besked er modtaget. Vi vender tilbage snart!",
    });
  } catch (err) {
    console.error("❌ Contact form error:", err);
    return res.status(500).json({
      error: "Der skete en fejl ved behandling af din besked",
    });
  }
});

export default router;
