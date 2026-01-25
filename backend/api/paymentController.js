/**
 * Payment Controller
 *
 * Handles Stripe payment processing and checkout workflows.
 * Manages checkout session creation, verification, and order creation.
 *
 * Main Features:
 * - Create Stripe checkout sessions with cart items
 * - Verify payment sessions and create orders
 * - Handle webhooks for payment events
 * - Mock mode for local development (when Stripe not configured)
 *
 * API Endpoints:
 * - POST /create-checkout-session: Create Stripe checkout
 * - POST /verify-session: Verify payment and create order
 * - POST /webhook: Handle Stripe webhook events
 */

import express from "express";
import Stripe from "stripe";
import { repositories } from "../utils/repository.js";
import { isStripeConfigured, getFrontendUrl } from "../utils/configManager.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

// ============================================
// Stripe Configuration
// ============================================

const STRIPE_KEY = process.env.STRIPE_SECRET_KEY;
const stripe = isStripeConfigured() ? new Stripe(STRIPE_KEY) : null;
const FRONTEND_URL = getFrontendUrl();

// ============================================
// POST /create-checkout-session
// ============================================

/**
 * Create a Stripe checkout session
 *
 * Requires:
 * - Authentication: User must be logged in
 * - Request body: { cartItems: Array<{id, quantity}> }
 *
 * Returns:
 * - url: Checkout URL to redirect user to Stripe
 * - sessionId: Session ID for tracking
 *
 * Local dev mode: Returns mock checkout URL if Stripe not configured
 */
router.post("/create-checkout-session", authenticate, async (req, res) => {
  try {
    // Mock mode for local development
    if (!isStripeConfigured()) {
      console.log(
        "⚠️  Stripe not configured - returning mock checkout session"
      );
      return res.json({
        url: `${FRONTEND_URL}/checkout/success?session_id=mock_session_${Date.now()}`,
        sessionId: `mock_session_${Date.now()}`,
      });
    }

    const { cartItems } = req.body;
    const userId = req.user.id;

    // Validate cart items exist and are non-empty
    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    // Fetch products to verify prices and calculate total
    const productRepository = repositories.Product();
    const lineItems = [];
    let totalAmount = 0;

    // Build Stripe line items from cart
    for (const item of cartItems) {
      const product = await productRepository.findOneBy({
        id: parseInt(item.id, 10),
      });

      if (!product) {
        return res.status(404).json({ error: `Product ${item.id} not found` });
      }

      const price = Math.round(parseFloat(product.price) * 100); // Convert to cents
      const quantity = parseInt(item.quantity, 10) || 1;

      lineItems.push({
        price_data: {
          currency: "dkk",
          product_data: {
            name: product.name,
            description: product.description || "",
            images: product.image_url ? [product.image_url] : [],
          },
          unit_amount: price,
        },
        quantity: quantity,
      });

      totalAmount += price * quantity;
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${FRONTEND_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${FRONTEND_URL}/checkout/cancel`,
      customer_email: req.user.email,
      metadata: {
        userId: userId,
        cartItems: JSON.stringify(cartItems),
      },
    });

    return res.json({
      sessionId: session.id,
      sessionUrl: session.url,
    });
  } catch (err) {
    console.error("Checkout session error:", err);
    return res.status(500).json({
      error: err.message || "Failed to create checkout session",
    });
  }
});

// ============================================
// POST /verify-session
// ============================================

/**
 * Verify Stripe checkout session and create order
 *
 * Requires:
 * - Authentication: User must be logged in
 * - Request body: { sessionId: string }
 *
 * Process:
 * 1. Retrieve session from Stripe
 * 2. Verify payment status is "paid"
 * 3. Extract cart items from metadata
 * 4. Create order record in database
 *
 * Local dev mode: Returns mock success if Stripe not configured
 */
router.post("/verify-session", authenticate, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const userId = req.user.id;

    if (!sessionId) {
      return res.status(400).json({ error: "Session ID required" });
    }

    // Mock mode for local development
    if (!STRIPE_CONFIGURED || sessionId.startsWith("mock_session_")) {
      console.log("⚠️  Stripe not configured - returning mock success");
      return res.json({
        success: true,
        paymentStatus: "paid",
        message: "Mock payment successful (local dev mode)",
      });
    }

    // Retrieve session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return res.status(400).json({ error: "Payment not completed" });
    }

    // Parse cart items from metadata
    let cartItems = [];
    if (session.metadata?.cartItems) {
      try {
        cartItems = JSON.parse(session.metadata.cartItems);
      } catch (e) {
        console.error("Failed to parse cart items:", e);
      }
    }

    // Create order in database
    const orderRepository = repositories.Order();
    const order = orderRepository.create({
      user_id: userId,
      products: cartItems,
      total_amount: (session.amount_total / 100).toFixed(2), // Convert from cents
      created_at: new Date(),
    });

    await orderRepository.save(order);

    return res.json({
      success: true,
      orderId: order.id,
      message: "Order created successfully",
    });
  } catch (err) {
    console.error("Verification error:", err);
    return res.status(500).json({
      error: err.message || "Failed to verify session",
    });
  }
});

// Stripe webhook handler
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    // Skip webhook processing if Stripe not configured
    if (!STRIPE_CONFIGURED) {
      console.log("⚠️  Stripe webhook skipped - not configured");
      return res.json({ received: true });
    }

    const sig = req.headers["stripe-signature"];

    try {
      const event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );

      // Handle different event types
      switch (event.type) {
        case "checkout.session.completed":
          const session = event.data.object;
          // Additional processing if needed
          break;

        case "payment_intent.succeeded":
          const paymentIntent = event.data.object;
          break;

        case "charge.refunded":
          const charge = event.data.object;
          break;

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      res.json({ received: true });
    } catch (err) {
      console.error("Webhook error:", err.message);
      res.status(400).send(`Webhook Error: ${err.message}`);
    }
  }
);

// Get payment status
router.get("/:sessionId", authenticate, async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Mock mode for local development
    if (!STRIPE_CONFIGURED || sessionId.startsWith("mock_session_")) {
      console.log("⚠️  Stripe not configured - returning mock status");
      return res.json({
        paymentStatus: "paid",
        customerEmail: req.user.email,
        amountTotal: 0,
      });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    return res.json({
      status: session.payment_status,
      sessionId: session.id,
      totalAmount: session.amount_total / 100,
      currency: session.currency.toUpperCase(),
    });
  } catch (err) {
    console.error("Payment status error:", err);
    return res.status(500).json({
      error: err.message || "Failed to retrieve payment status",
    });
  }
});

export default router;
