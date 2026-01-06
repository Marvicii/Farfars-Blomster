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

export default router;
