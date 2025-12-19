import express from "express";
import { AppDataSource } from "../db/typeorm.js";
import { authenticate, requireRole } from "../middleware/authMiddleware.js"; // Auth guard helpers

const router = express.Router();

// Get all products
router.get("/", async (req, res) => {
  try {
    const products = await AppDataSource.getRepository("Product").find();
    console.log(`Fetched ${products.length} products`);
    res.json(products);
  } catch (err) {
    console.error("Error fetching products:", err.message);
    console.error("Full error:", err);
    res.status(500).json({ error: err.message || "Failed to fetch products" });
  }
});

// Get event names (must be before /:id route to avoid route collision)
router.get("/event_names", async (req, res) => {
  try {
    // Fetch all products from database
    const products = await AppDataSource.getRepository("Product").find();

    // Collect all event IDs from products
    const allEvents = products
      .map((p) => p.events || []) // Extract events array from each product
      .flat(); // Flatten nested arrays into single array

    // Get unique event names using Set
    const uniqueEvents = [...new Set(allEvents)];

    // If no events found, return default options
    if (uniqueEvents.length === 0) {
      const defaultEvents = [
        "Bryllup",
        "Begravelse",
        "Jubilæum",
        "Tak for hjælpen",
      ];
      return res.json(defaultEvents);
    }

    // Return sorted unique events array (alphabetically for strings)
    res.json(uniqueEvents.sort());
  } catch (err) {
    console.error("Error fetching event names:", err.message);
    res
      .status(500)
      .json({ error: err.message || "Failed to fetch event names" });
  }
});

// Get product by ID
router.get("/:id", async (req, res) => {
  try {
    const product = await AppDataSource.getRepository("Product").findOneBy({
      id: parseInt(req.params.id),
    });
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// Create a new product
router.post("/", authenticate, requireRole("admin"), async (req, res) => {
  // Admin-only product creation
  try {
    const { name, description, max_price, min_price, added_product } = req.body;
    const product = AppDataSource.getRepository("Product").create({
      name,
      description,
      max_price,
      min_price,
      added_product: added_product || [],
    });
    const saved = await AppDataSource.getRepository("Product").save(product);
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: "Failed to create product" });
  }
});

// Update a product by ID
router.put("/:id", authenticate, requireRole("admin"), async (req, res) => {
  // Admin-only product updates
  try {
    const { name, description, max_price, min_price, added_product } = req.body;
    await AppDataSource.getRepository("Product").update(
      { id: parseInt(req.params.id) },
      { name, description, max_price, min_price, added_product }
    );
    const product = await AppDataSource.getRepository("Product").findOneBy({
      id: parseInt(req.params.id),
    });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to update product" });
  }
});

// Delete a product by ID
router.delete("/:id", authenticate, requireRole("admin"), async (req, res) => {
  // Admin-only product deletes
  try {
    await AppDataSource.getRepository("Product").delete({
      id: parseInt(req.params.id),
    });
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete product" });
  }
});

export default router;
