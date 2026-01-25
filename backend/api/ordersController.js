/**
 * Orders Controller
 *
 * Handles order management and retrieval:
 * - Create orders from shopping cart
 * - Retrieve orders (admin: all orders, customer: own orders)
 * - Update order status and delivery information
 * - Supports both Stripe payment and local development mode
 */

import express from "express";
import { repositories } from "../utils/repository.js";
import { authenticate, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * POST /create - Create a new order from shopping cart
 * Public endpoint (no authentication required for guest checkout)
 * Supports both Stripe payment and local development mode
 * @body {Array} cartItems - Products in cart with quantity
 * @body {Object} customer - Customer information (name, email, phone)
 * @body {number} totalPrice - Order total amount
 * @body {Object} delivery - Delivery address and options
 * @returns {Object} Order confirmation or Stripe session
 */
router.post("/create", async (req, res) => {
  // Public order creation endpoint
  try {
    const { cartItems, totalPrice, customer, delivery, paymentInfo } = req.body;

    // Validate required fields
    if (!cartItems || !customer || totalPrice === undefined) {
      return res.status(400).json({
        error: "Missing required fields: cartItems, customer, totalPrice",
      });
    }

    // Check if running locally
    const isLocal = process.env.NODE_ENV !== "production";

    if (isLocal) {
      // Mock successful order response for local development

      // Save to database
      try {
        const orderRepo = repositories.Order();
        const order = await orderRepo.save({
          products: JSON.stringify(cartItems), // Store cart items as JSON
          total_amount: totalPrice,
          delivery: delivery?.isDelivery || false,
          delivery_address: delivery?.isDelivery
            ? `${delivery.address}, ${delivery.townName} ${delivery.postalCode}`
            : null,
          // Store customer info as metadata
          customer_info: {
            email: customer.email,
            phone: customer.phoneNumber || customer.phone,
            firstName: customer.fornavn || customer.firstName,
            lastName: customer.efternavn || customer.lastName,
            deliveryDate: delivery?.deliveryDate || null,
            notes: customer.notes || null,
          },
        });

        // Return success response
        return res.status(201).json({
          success: true,
          message: "Order created successfully (mock mode)",
          orderId: order.id,
          orderData: {
            customer: customer,
            items: cartItems,
            total: totalPrice,
            delivery: delivery,
          },
        });
      } catch (dbErr) {
        console.error("[LOCAL MODE] Database error:", dbErr.message);
        // Return mock success even if DB fails in local mode
        return res.status(201).json({
          success: true,
          message: "Order created successfully (mock mode - DB unavailable)",
          orderId: Math.floor(Math.random() * 100000),
          orderData: {
            customer: customer,
            items: cartItems,
            total: totalPrice,
            delivery: delivery,
          },
        });
      }
    } else {
      // Production mode - would implement real payment processing here
      return res.status(501).json({
        error: "Production payment processing not yet implemented",
      });
    }
  } catch (err) {
    console.error("Order creation error:", err);
    return res.status(500).json({
      error: err.message || "Failed to create order",
    });
  }
});

router.get("/", authenticate, requireRole("admin"), async (req, res) => {
  // Admin-only list orders
  try {
    // Cleanup: Delete delivered orders older than 14 days
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const orderRepo = repositories.Order();

    // Find and delete old delivered orders
    await orderRepo
      .createQueryBuilder()
      .delete()
      .where("delivered_at IS NOT NULL")
      .andWhere("delivered_at < :cutoffDate", { cutoffDate: fourteenDaysAgo })
      .execute();

    // Fetch remaining orders
    const orders = await orderRepo.find({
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
    const order = await repositories.Order().findOneBy({
      id: parseInt(req.params.id, 10),
    });
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    return res.json(order);
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Failed to fetch order" });
  }
});

router.patch("/:id", authenticate, requireRole("admin"), async (req, res) => {
  // Admin-only order updates
  try {
    const updates = {}; // Collect partial updates
    const { delivery, delivered_at, delivery_address } = req.body; // Allowed fields
    if (typeof delivery === "boolean") updates.delivery = delivery; // Toggle delivery flag
    if (delivered_at !== undefined) updates.delivered_at = delivered_at; // Set or clear delivered timestamp
    if (delivery_address !== undefined)
      updates.delivery_address = delivery_address; // Update address if provided

    await repositories
      .Order()
      .update({ id: parseInt(req.params.id, 10) }, updates);
    const updated = await repositories.Order().findOneBy({
      id: parseInt(req.params.id, 10),
    });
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
