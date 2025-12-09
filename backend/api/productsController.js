import express from "express";
import { AppDataSource } from "../db/typeorm.js";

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

// Get product by ID
router.get("/:id", async (req, res) => {
    try {
        const product = await AppDataSource.getRepository("Product").findOneBy({ id: parseInt(req.params.id) });
        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch product" });
    }
});

// Create a new product
router.post("/", async (req, res) => {
    try {
        const { name, description, max_price, min_price, added_product } = req.body;
        const product = AppDataSource.getRepository("Product").create({
            name,
            description,
            max_price,
            min_price,
            added_product: added_product || []
        });
        const saved = await AppDataSource.getRepository("Product").save(product);
        res.status(201).json(saved);
    } catch (err) {
        res.status(500).json({ error: "Failed to create product" });
    }
});

// Update a product by ID
router.put("/:id", async (req, res) => {
    try {
        const { name, description, max_price, min_price, added_product } = req.body;
        await AppDataSource.getRepository("Product").update(
            { id: parseInt(req.params.id) },
            { name, description, max_price, min_price, added_product }
        );
        const product = await AppDataSource.getRepository("Product").findOneBy({ id: parseInt(req.params.id) });
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: "Failed to update product" });
    }
});

// Delete a product by ID
router.delete("/:id", async (req, res) => {
    try {
        await AppDataSource.getRepository("Product").delete({ id: parseInt(req.params.id) });
        res.json({ message: "Product deleted" });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete product" });
    }
});

export default router;