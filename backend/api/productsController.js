/**
 * Products Controller
 *
 * Handles all product-related API endpoints:
 * - Retrieve products with filtering, sorting, and search
 * - Manage events associated with products
 * - CRUD operations for products (admin only)
 * - Image upload and processing for product listings
 */

import express from "express";
import { repositories } from "../utils/repository.js";
import { parseIntArray, parseTextArray } from "../utils/validation.js";
import { authenticate, requireRole } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
import { processImage, deleteImages } from "../middleware/imageProcessor.js";

const router = express.Router();

/**
 * GET / - Retrieve all products with filtering, sorting, and search
 * Query parameters:
 *   - sort: 'newest' | 'oldest' | 'cheapest' | 'most_expensive'
 *   - events: CSV or JSON array of event names to filter by
 *   - search: Text search in product name and description
 * Returns: Array of products matching criteria
 */
router.get("/", async (req, res) => {
  try {
    const { sort, events, search } = req.query;
    const eventFilter = parseTextArray(events);
    const searchTerm = (search || "").toString().trim().toLowerCase();

    const products = await repositories.Product().find();

    // Helper to find minimum price from price_points array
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

/**
 * GET /event_names - Retrieve all unique event names from products
 * Returns: Array of unique event names for filtering/categorization
 */
router.get("/event_names", async (req, res) => {
  try {
    const products = await repositories.Product().find();
    const allEvents = products.map((p) => p.events || []).flat();
    const defaults = [
      "Bryllup",
      "Begravelse/Bisættelse",
      "Jubilæum",
      "Tak for hjælpen",
    ];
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
    const defaults = [
      "Bryllup",
      "Begravelse/Bisættelse",
      "Jubilæum",
      "Tak for hjælpen",
    ];
    const products = await repositories.Product().find();

    console.log(`[DEBUG] Found ${products.length} products`);
    const result = {};
    const usedProductIds = new Set(); // Track which products have been assigned

    for (const eventName of defaults) {
      // Filter products that have this event and have images
      // Events are stored as arrays in the product record
      const filtered = products.filter((p) => {
        const events = Array.isArray(p.events) ? p.events : [];
        const hasImage = p.thumbnail_url && p.thumbnail_url.length > 0;
        const notAlreadyUsed = !usedProductIds.has(p.id);
        return events.includes(eventName) && hasImage && notAlreadyUsed;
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
        // Mark this product as used so other events get different images
        usedProductIds.add(oldestProduct.id);
        console.log(
          `[DEBUG] Assigned product ${oldestProduct.id} to event "${eventName}"`
        );
      }
    }

    console.log(
      `[DEBUG] Returning result with ${Object.keys(result).length} events`
    );
    res.json(result);
  } catch (err) {
    console.error("Error fetching oldest product images:", err);
    res
      .status(500)
      .json({ error: "Failed to fetch product images", details: err.message });
  }
});

// Get product by ID
router.get("/:id", async (req, res) => {
  try {
    const product = await repositories.Product().findOneBy({
      id: parseInt(req.params.id, 10),
    });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

/**
 * POST / - Create a new product with image uploads (admin only)
 * Requires: Authentication + admin role
 * Body: name, description, price_points (array), events (array), images (multipart upload)
 * Returns: Created product object
 */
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

      const productRepo = repositories.Product();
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

/**
 * PUT /:id - Update an existing product (admin only)
 * Requires: Authentication + admin role
 * Body: name, description, price_points, events, images (optional)
 * Returns: Updated product object
 */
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
      const productRepo = repositories.Product();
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

/**
 * DELETE /:id - Delete a product and associated images (admin only)
 * Requires: Authentication + admin role
 *
 * Cleanup:
 * - Deletes associated images
 * - Removes from other products' added_product (tilkøb) lists
 *
 * Returns: Confirmation message
 */
router.delete("/:id", authenticate, requireRole("admin"), async (req, res) => {
  try {
    const productId = parseInt(req.params.id, 10);
    const productRepo = repositories.Product();

    const product = await productRepo.findOneBy({
      id: productId,
    });

    if (product) {
      // Delete associated images
      const images = Array.isArray(product.image_urls)
        ? product.image_urls
        : [];
      await deleteImages(images);

      // Remove this product from other products' added_product (tilkøb) lists
      const allProducts = await productRepo.find();
      for (const otherProduct of allProducts) {
        const addedProducts = Array.isArray(otherProduct.added_product)
          ? otherProduct.added_product
          : [];

        if (addedProducts.includes(productId)) {
          // Filter out the deleted product ID
          otherProduct.added_product = addedProducts.filter(
            (id) => id !== productId
          );
          await productRepo.save(otherProduct);
          console.log(
            `[CLEANUP] Removed deleted product ${productId} from product ${otherProduct.id}'s tilkøb list`
          );
        }
      }
    }

    await productRepo.delete({
      id: productId,
    });
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("Failed to delete product", err);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

export default router;
