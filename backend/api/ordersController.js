import express from "express"; // Router factory
import { AppDataSource } from "../db/typeorm.js"; // DB access
import { authenticate, requireRole } from "../middleware/authMiddleware.js"; // Auth guards

const router = express.Router(); // Create router

router.post("/create", async (req, res) => {
  // Public order creation endpoint
  try {
    const { cartItems, totalPrice, customer, delivery, paymentInfo } = req.body;

    // Validate required fields
    if (!cartItems || !customer || !totalPrice === undefined) {
      return res.status(400).json({
        error: "Missing required fields: cartItems, customer, totalPrice",
      });
    }

    // Check if running locally
    const isLocal = process.env.NODE_ENV !== "production";

    if (isLocal) {
      // Mock successful order response for local development
      console.log("[LOCAL MODE] Creating mock order with data:", {
        customer,
        cartItems,
        totalPrice,
        delivery,
        paymentInfo: { ...paymentInfo, cardNumber: "****" }, // Don't log full card number
      });

      // Save to database
      try {
        const order = await AppDataSource.getRepository("Order").save({
          products: JSON.stringify(cartItems), // Store cart items as JSON
          total_amount: totalPrice,
          delivery: delivery.isDelivery || false,
          delivery_address: delivery.isDelivery
            ? `${delivery.address}, ${delivery.townName} ${delivery.postalCode}`
            : null,
          // Store customer info as metadata in products JSONB
          customer_info: {
            email: customer.email,
            phoneNumber: customer.phoneNumber,
            fornavn: customer.fornavn,
            efternavn: customer.efternavn,
            deliveryDate: delivery.deliveryDate,
          },
        });

        console.log("[LOCAL MODE] Order saved successfully:", order);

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
