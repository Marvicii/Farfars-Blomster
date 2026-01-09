import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { AppDataSource } from "../db/typeorm.js";
import { authenticate } from "../middleware/authMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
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

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate that content is not empty or just whitespace
const isValidContent = (content) => {
  return content && content.trim().length > 0;
};

// Simple HTML sanitization - strips all HTML tags
const sanitizeHTML = (text) => {
  if (!text) return text;
  // Remove script tag content first, then remove all tags
  return text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<[^>]*>/g, "");
};

// get opening hours and store information
router.get("/basic", async (req, res) => {
  try {
    const storeInfo = await AppDataSource.getRepository(
      "StoreInformation"
    ).find({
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

// social medias
router.get("/social-medias", async (req, res) => {
  try {
    const socialMedias = await AppDataSource.getRepository(
      "StoreInformation"
    ).find({
      select: ["facebook_url", "instagram_url"],
    });
    res.json(socialMedias);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch social medias" });
  }
});

// Fetch last 2 Facebook posts
router.get("/facebook-posts", async (req, res) => {
  try {
    const FACEBOOK_PAGE_ID = "100094625834548";
    const FACEBOOK_ACCESS_TOKEN = process.env.FACEBOOK_ACCESS_TOKEN;

    if (!FACEBOOK_ACCESS_TOKEN) {
      return res.status(500).json({
        error: "Facebook access token not configured",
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

      const storeInfoRepo = AppDataSource.getRepository("StoreInformation");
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

    console.log("✅ Contact form submission:", {
      email,
      title: sanitizedTitle,
    });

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
