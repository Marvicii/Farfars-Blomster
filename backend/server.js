/**
 * Main Server File
 *
 * Express server setup with:
 * - CORS configuration for frontend communication
 * - Static file serving (product images, etc)
 * - Route mounting for all API endpoints
 * - Database initialization
 */

// Load environment variables
import dotenv from "dotenv";
dotenv.config();
console.log("✅ .env loaded. JWT_SECRET present:", !!process.env.JWT_SECRET);

// Express and middleware imports
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import "reflect-metadata"; // Required for TypeORM decorators

// API route imports
import productsController from "./api/productsController.js";
import storeInformationController from "./api/storeInformationController.js";
import authController from "./api/authController.js"; // Authentication routes
import ordersController from "./api/ordersController.js"; // Order management routes
import paymentController from "./api/paymentController.js"; // Payment/checkout routes
import notesController from "./api/notesController.js"; // Worker notes routes

// Database and utilities
import { fileURLToPath } from "url";
import { initializeDatabase } from "./db/typeorm.js";

// Setup dirname for ES modules
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const Port = process.env.PORT || 5038;
const origin = process.env.CORS_ORIGIN;

// CORS middleware - allow frontend to make requests
app.use(cookieParser()); // Parse cookies from requests
app.use(
  cors({
    origin: origin, // Allow requests from frontend URL
    credentials: true, // Allow cookies to be sent
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parser middleware - parse incoming JSON
app.use(express.json());

// Static file serving - serve uploaded product images
// These routes allow the frontend to access uploaded files
app.use("/uploads/img", express.static(path.join(__dirname, "uploads/img")));
app.use(
  "/uploads/thumbnails",
  express.static(path.join(__dirname, "uploads/thumbnails"))
);
app.use(
  "/uploads/general",
  express.static(path.join(__dirname, "uploads/general"))
);
app.use(
  "/uploads/products",
  express.static(path.join(__dirname, "uploads/products"))
);

// API Route mounting - attach controllers to routes
app.use("/api/products", productsController);
app.use("/api/store-information", storeInformationController);
app.use("/api/auth", authController); // Login/register/logout
app.use("/api/orders", ordersController); // Admin order operations
app.use("/api/payment", paymentController); // Payment and checkout
app.use("/api/notes", notesController); // Worker notes

/**
 * startServer - Initialize database and start Express server
 */
async function startServer() {
  try {
    // Connect to database and sync schema
    await initializeDatabase();

    // Start listening on configured port
    app.listen(Port, () => {
      console.log(`Server running on port ${Port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

// Start the server
startServer();

export { app };
