import express from "express"; // Router factory
import { AppDataSource } from "../db/typeorm.js"; // DB access
import { authenticate, requireRole } from "../middleware/authMiddleware.js"; // Auth guards

const router = express.Router(); // Create router

router.get("/", authenticate, requireRole("admin"), async (req, res) => {
  // Admin-only list orders
  try {
    const orders = await AppDataSource.getRepository("Order").find({
      order: { created_at: "DESC" },
    }); // Fetch newest first
    return res.json(orders); // Return orders
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Failed to fetch orders" }); // Error response
  }
});

router.get("/:id", authenticate, requireRole("admin"), async (req, res) => {
  // Admin-only single order
  try {
    const order = await AppDataSource.getRepository("Order").findOneBy({
      id: parseInt(req.params.id, 10),
    }); // Lookup by id
    if (!order) {
      return res.status(404).json({ error: "Order not found" }); // 404 if missing
    }
    return res.json(order); // Return order
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Failed to fetch order" }); // Error response
  }
});

router.patch("/:id", authenticate, requireRole("admin"), async (req, res) => {
  // Admin-only order updates
  try {
    const updates = {}; // Collect partial updates
    const { delivery, delivered_at, delivery_address } = req.body; // Allowed fields
    if (typeof delivery === "boolean") updates.delivery = delivery; // Toggle delivery flag
    if (delivered_at) updates.delivered_at = delivered_at; // Set delivered timestamp
    if (delivery_address !== undefined)
      updates.delivery_address = delivery_address; // Update address if provided

    await AppDataSource.getRepository("Order").update(
      { id: parseInt(req.params.id, 10) },
      updates
    ); // Apply patch
    const updated = await AppDataSource.getRepository("Order").findOneBy({
      id: parseInt(req.params.id, 10),
    }); // Fetch updated row
    if (!updated) {
      return res.status(404).json({ error: "Order not found" }); // 404 if missing after update
    }
    return res.json(updated); // Return updated order
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Failed to update order" }); // Error response
  }
});

export default router; // Export router
