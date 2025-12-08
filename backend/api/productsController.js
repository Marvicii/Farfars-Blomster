import express from "express";
import { pool } from "../db/connect.js";

const router = express.Router();

// Get all products
router.get("/", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM products");
        console.log(`Fetched ${result.rows.length} products`);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching products:", err.message);
        console.error("Full error:", err);
        res.status(500).json({ error: err.message || "Failed to fetch products" });
    }
});

// Get product by ID
router.get("/:id", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM products WHERE id = $1", [req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Product not found" });
        }
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch product" });
    }
});

// Create a new product
router.post("/", async (req, res) => {
    try {
        const { name, description, max_price, min_price, added_product } = req.body;
        const result = await pool.query(
            "INSERT INTO products (name, description, max_price, min_price, added_product) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [name, description, max_price, min_price, added_product || []]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: "Failed to create product" });
    }
});

// Update a product by ID
router.put("/:id", async (req, res) => {
    try {
        const { name, description, max_price, min_price, added_product } = req.body;
        const result = await pool.query(
            "UPDATE products SET name = $1, description = $2, max_price = $3, min_price = $4, added_product = $5 WHERE id = $6 RETURNING *",
            [name, description, max_price, min_price, added_product, req.params.id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: "Failed to update product" });
    }
});

// Delete a product by ID
router.delete("/:id", async (req, res) => {
    try {
        await pool.query("DELETE FROM products WHERE id = $1", [req.params.id]);
        res.json({ message: "Product deleted" });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete product" });
    }
});

export default router;