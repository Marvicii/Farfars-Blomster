import express from "express";
import { AppDataSource } from "../db/typeorm.js";
import { authenticate, requireRole } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
import { processImage, deleteImages } from "../middleware/imageProcessor.js";

const router = express.Router();

const parseIntArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value))
    return value
      .map((v) => parseInt(v, 10))
      .filter((v) => !isNaN(v))
      .sort((a, b) => a - b);

  if (typeof value === "string") {
    const trimmed = value.trim();

    // Check for JSON array format FIRST
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .map((v) => parseInt(v, 10))
            .filter((v) => !isNaN(v))
            .sort((a, b) => a - b);
        }
      } catch (e) {
        return [];
      }
    }

    // Then support comma-separated query strings (e.g., "1,2,3")
    if (trimmed.includes(",")) {
      return trimmed
        .split(",")
        .map((v) => parseInt(v.trim(), 10))
        .filter((v) => !isNaN(v))
        .sort((a, b) => a - b);
    }

    // Try to parse as single integer
    const single = parseInt(trimmed, 10);
    if (!isNaN(single)) {
      return [single];
    }
  }

  return [];
};

// Parse text array inputs robustly: array, JSON string, comma-separated string
const parseTextArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((v) => (v ?? "").toString().trim())
      .filter((v) => v.length > 0);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    // If it's a JSON array string
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .map((v) => (v ?? "").toString().trim())
            .filter((v) => v.length > 0);
        }
      } catch (e) {
        // fall through to CSV parsing
      }
    }
    // Comma-separated string
    if (trimmed.includes(",")) {
      return trimmed
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v.length > 0);
    }
    // Single string
    return trimmed.length ? [trimmed] : [];
  }
  return [];
};

// Get all products with optional sorting, event filtering, and search
router.get("/", async (req, res) => {
  try {
    const { sort, events, search } = req.query;
    const eventFilter = parseTextArray(events);
    const searchTerm = (search || "").toString().trim().toLowerCase();

    const products = await AppDataSource.getRepository("Product").find();

    const minPrice = (arr) => {
      const nums = (arr || [])
        .map((n) => parseInt(n, 10))
        .filter((n) => !isNaN(n));
      return nums.length ? Math.min(...nums) : Infinity;
    };

    const maxPrice = (arr) => {
      const nums = (arr || [])
        .map((n) => parseInt(n, 10))
        .filter((n) => !isNaN(n));
      return nums.length ? Math.max(...nums) : -Infinity;
    };

    let result = products;

    if (eventFilter.length) {
      result = result.filter((p) => {
        const ev = Array.isArray(p.events) ? p.events : [];
        return ev.some((e) => eventFilter.includes(e));
      });
    }

    if (searchTerm) {
      result = result.filter((p) => {
        const name = (p.name || "").toLowerCase();
        const description = (p.description || "").toLowerCase();
        return name.includes(searchTerm) || description.includes(searchTerm);
      });
    }

    if (sort) {
      switch (sort) {
        case "newest":
          result = result.sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
          );
          break;
        case "oldest":
          result = result.sort(
            (a, b) => new Date(a.created_at) - new Date(b.created_at)
          );
          break;
        case "cheapest":
          result = result.sort(
            (a, b) => minPrice(a.price_points) - minPrice(b.price_points)
          );
          break;
        case "most_expensive":
          result = result.sort(
            (a, b) => maxPrice(b.price_points) - maxPrice(a.price_points)
          );
          break;
        default:
          break;
      }
    }

    res.json(result);
  } catch (err) {
    console.error("Error fetching products:", err.message);
    res.status(500).json({ error: err.message || "Failed to fetch products" });
  }
});

// Get event names (unique)
router.get("/event_names", async (req, res) => {
  try {
    const products = await AppDataSource.getRepository("Product").find();
    const allEvents = products.map((p) => p.events || []).flat();
    const defaults = ["Bryllup", "Begravelse", "Jubilæum", "Tak for hjælpen"];
    const uniqueEvents = [...new Set([...defaults, ...allEvents])].sort();
    res.json(uniqueEvents);
  } catch (err) {
    console.error("Error fetching event names:", err.message);
    res
      .status(500)
      .json({ error: err.message || "Failed to fetch event names" });
  }
});

// Get oldest product images for all default events in one call
router.get("/events/oldest-images", async (req, res) => {
  try {
    const defaults = ["Bryllup", "Begravelse", "Jubilæum", "Tak for hjælpen"];
    const products = await AppDataSource.getRepository("Product").find();
    const result = {};

    for (const eventName of defaults) {
      // Filter products that have this event and have images
      const filtered = products.filter((p) => {
        const events = Array.isArray(p.events) ? p.events : [];
        const hasImage = p.thumbnail_url && p.thumbnail_url.length > 0;
        return events.includes(eventName) && hasImage;
      });

      if (filtered.length > 0) {
        // Sort by created_at ascending to get the oldest
        filtered.sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at)
        );
        const oldestProduct = filtered[0];
        result[eventName] = {
          id: oldestProduct.id,
          name: oldestProduct.name,
          thumbnail_url: oldestProduct.thumbnail_url,
        };
      }
    }

    res.json(result);
  } catch (err) {
    console.error("Error fetching oldest product images:", err.message);
    res.status(500).json({ error: "Failed to fetch product images" });
  }
});

// Get oldest product image for a specific event
router.get("/event/:eventName/oldest-image", async (req, res) => {
  try {
    const { eventName } = req.params;
    const products = await AppDataSource.getRepository("Product").find();

    // Filter products that have this event and have images
    const filtered = products.filter((p) => {
      const events = Array.isArray(p.events) ? p.events : [];
      const hasImage = p.thumbnail_url && p.thumbnail_url.length > 0;
      return events.includes(eventName) && hasImage;
    });

    if (filtered.length === 0) {
      return res
        .status(404)
        .json({ error: "No products found for this event" });
    }

    // Sort by created_at ascending to get the oldest
    filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    const oldestProduct = filtered[0];
    res.json({
      id: oldestProduct.id,
      name: oldestProduct.name,
      thumbnail_url: oldestProduct.thumbnail_url,
      event: eventName,
    });
  } catch (err) {
    console.error("Error fetching oldest product image:", err.message);
    res.status(500).json({ error: "Failed to fetch product image" });
  }
});

// Get product by ID
router.get("/:id", async (req, res) => {
  try {
    const product = await AppDataSource.getRepository("Product").findOneBy({
      id: parseInt(req.params.id, 10),
    });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// Create product
router.post(
  "/",
  authenticate,
  requireRole("admin"),
  upload.array("images", 6),
  async (req, res) => {
    try {
      const {
        name,
        description,
        price_points,
        events,
        added_product,
        multiplePurchase,
      } = req.body;

      if (!name) return res.status(400).json({ error: "Name is required" });
      if (!req.files || req.files.length === 0) {
        return res
          .status(400)
          .json({ error: "At least one image is required" });
      }

      // Process all uploaded images
      const imageProcessPromises = req.files.map((file, index) =>
        processImage(file.buffer, `product_${Date.now()}_${index}`)
      );

      const processedImages = await Promise.all(imageProcessPromises);

      // Use first image as thumbnail, collect all original URLs
      const thumbnail_url = processedImages[0].thumbnail;
      const image_urls = processedImages.map((img) => img.original);

      const productRepo = AppDataSource.getRepository("Product");
      const product = productRepo.create({
        name,
        description,
        price_points: parseIntArray(price_points),
        events: parseTextArray(events),
        added_product: parseIntArray(added_product),
        multiplePurchase:
          multiplePurchase === "true" || multiplePurchase === true,
        thumbnail_url,
        image_urls,
      });

      const saved = await productRepo.save(product);
      res.status(201).json(saved);
    } catch (err) {
      console.error("Failed to create product", err);
      res
        .status(500)
        .json({ error: err.message || "Failed to create product" });
    }
  }
);

// Update product
router.put(
  "/:id",
  authenticate,
  requireRole("admin"),
  upload.array("images", 6),
  async (req, res) => {
    try {
      const {
        name,
        description,
        price_points,
        events,
        added_product,
        keep_images,
        multiplePurchase,
      } = req.body;
      const productRepo = AppDataSource.getRepository("Product");
      const existing = await productRepo.findOneBy({
        id: parseInt(req.params.id, 10),
      });
      if (!existing)
        return res.status(404).json({ error: "Product not found" });

      const updateData = {
        ...(name && { name }),
        ...(description && { description }),
      };

      if (price_points !== undefined)
        updateData.price_points = parseIntArray(price_points);
      if (events !== undefined) updateData.events = parseTextArray(events);
      if (added_product !== undefined)
        updateData.added_product = parseIntArray(added_product);
      if (multiplePurchase !== undefined)
        updateData.multiplePurchase =
          multiplePurchase === "true" || multiplePurchase === true;

      // Handle images
      let keptImages = [];
      try {
        keptImages = keep_images ? JSON.parse(keep_images) : [];
      } catch (e) {
        console.warn("Failed to parse keep_images", e);
      }

      const oldImages = Array.isArray(existing.image_urls)
        ? existing.image_urls
        : [];

      // Delete images that are not in keep_images
      const imagesToDelete = oldImages.filter(
        (url) => !keptImages.includes(url)
      );
      if (imagesToDelete.length > 0) {
        await deleteImages(imagesToDelete);
      }

      // Process new images
      let newImageUrls = [];
      if (req.files && req.files.length > 0) {
        const imageProcessPromises = req.files.map((file, index) =>
          processImage(
            file.buffer,
            `product_${existing.id}_${Date.now()}_${index}`
          )
        );

        const processedImages = await Promise.all(imageProcessPromises);
        newImageUrls = processedImages.map((img) => img.original);
      }

      // Combine kept images with new images
      const allImages = [...keptImages, ...newImageUrls];

      if (allImages.length > 0) {
        updateData.image_urls = allImages;
        updateData.thumbnail_url = allImages[0].replace(
          "/original/",
          "/thumbnail/"
        );
      }

      const saved = await productRepo.save({ ...existing, ...updateData });
      res.json(saved);
    } catch (err) {
      console.error("Failed to update product", err);
      res
        .status(500)
        .json({ error: err.message || "Failed to update product" });
    }
  }
);

// Delete product
router.delete("/:id", authenticate, requireRole("admin"), async (req, res) => {
  try {
    const productRepo = AppDataSource.getRepository("Product");
    const product = await productRepo.findOneBy({
      id: parseInt(req.params.id, 10),
    });

    if (product) {
      // Delete associated images
      const images = Array.isArray(product.image_urls)
        ? product.image_urls
        : [];
      await deleteImages(images);
    }

    await productRepo.delete({
      id: parseInt(req.params.id, 10),
    });
    res.json({ message: "Product deleted" });
  } catch (err) {
    console.error("Failed to delete product", err);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

export default router;
