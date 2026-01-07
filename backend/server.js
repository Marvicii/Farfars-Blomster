import dotenv from "dotenv";
dotenv.config();
console.log("✅ .env loaded. JWT_SECRET present:", !!process.env.JWT_SECRET);
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import "reflect-metadata";

import productsController from "./api/productsController.js";
import storeInformationController from "./api/storeInformationController.js";
import authController from "./api/authController.js"; // Auth routes
import ordersController from "./api/ordersController.js"; // Order admin routes
import { fileURLToPath } from "url";
import { initializeDatabase } from "./db/typeorm.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const Port = process.env.PORT || 5038;
const origin = process.env.CORS_ORIGIN;

app.use(cookieParser());
app.use(
  cors({
    origin: origin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// Serve uploaded files from different subdirectories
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

app.use("/api/products", productsController);
app.use("/api/store-information", storeInformationController);
app.use("/api/auth", authController); // Login/register/logout/me
app.use("/api/orders", ordersController); // Admin order operations
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(Port, () => {
      console.log(`Server running on port ${Port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

startServer();

export { app };
