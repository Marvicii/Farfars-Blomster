import express from "express"; // Router factory
import bcrypt from "bcryptjs"; // Password hashing library
import jwt from "jsonwebtoken"; // JWT signing/verifying
import { AppDataSource } from "../db/typeorm.js"; // TypeORM data source
import { authenticate, attachUser } from "../middleware/authMiddleware.js"; // Auth helpers

const router = express.Router(); // Create an Express router

// Helper to get config values at runtime, not at import time
function getConfig() {
  return {
    JWT_SECRET: process.env.JWT_SECRET,
    TOKEN_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
    COOKIE_SECURE: process.env.NODE_ENV === "production",
    COOKIE_SAME_SITE: process.env.NODE_ENV === "production" ? "none" : "lax",
    COOKIE_MAX_AGE: 7 * 24 * 60 * 60 * 1000,
  };
}

function issueToken(user) {
  const config = getConfig();
  if (!config.JWT_SECRET) {
    throw new Error("JWT_SECRET not configured"); // Cannot sign token without secret
  }
  return jwt.sign({ sub: user.uuid, role: user.role }, config.JWT_SECRET, {
    expiresIn: config.TOKEN_EXPIRES_IN,
  }); // Sign token with subject and role
}

function setAuthCookie(res, token) {
  const config = getConfig();
  res.cookie("token", token, {
    httpOnly: true, // Mitigate XSS
    secure: config.COOKIE_SECURE, // HTTPS-only in production
    sameSite: config.COOKIE_SAME_SITE, // Cross-site setting for frontend
    maxAge: config.COOKIE_MAX_AGE, // Cookie validity
  });
}

function sanitizeUser(user) {
  return {
    id: user.id,
    uuid: user.uuid,
    name: user.name,
    email: user.email,
    role: user.role,
  }; // Strip sensitive fields
}

router.post("/register", attachUser, async (req, res) => {
  try {
    const config = getConfig();
    const { name, email, password, role } = req.body; // Registration payload
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required" }); // Basic validation
    }

    const userRepo = AppDataSource.getRepository("User"); // Repo handle
    const normalizedEmail = email.toLowerCase(); // Normalize email to lowercase
    const existing = await userRepo.findOneBy({ email: normalizedEmail }); // Enforce unique email
    if (existing) {
      return res.status(409).json({ error: "User already exists" }); // Conflict if email taken
    }

    const userCount = await userRepo.count(); // Count current users
    const creatingFirstUser = userCount === 0; // First user bootstrap

    if (!creatingFirstUser) {
      if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ error: "Only admins can create users" }); // Only admins create subsequent users
      }
    }

    const assignedRole = creatingFirstUser ? "admin" : role || "user"; // First user is admin; otherwise provided role or user
    if (!config.JWT_SECRET) {
      return res.status(500).json({ error: "JWT_SECRET not configured" }); // Ensure secret exists
    }

    const password_hash = await bcrypt.hash(password, 10); // Hash password
    const newUser = userRepo.create({
      name,
      email: normalizedEmail,
      password_hash,
      role: assignedRole,
    }); // Build entity
    const saved = await userRepo.save(newUser); // Persist user

    const token = issueToken(saved); // Create JWT
    setAuthCookie(res, token); // Set session cookie

    return res.status(201).json({ user: sanitizeUser(saved), token }); // Return safe user and token
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Failed to register user" }); // Handle unexpected errors
  }
});

router.post("/login", async (req, res) => {
  try {
    const config = getConfig();
    const { email, password } = req.body; // Login payload
    if (!email || !password) {
      return res.status(400).json({ error: "Email og Kodeord er påkrævet" }); // Validate input
    }
    if (!config.JWT_SECRET) {
      return res.status(500).json({ error: "JWT_SECRET ikke konfigureret" }); // Secret needed to sign tokens
    }

    const userRepo = AppDataSource.getRepository("User"); // Repo handle
    const normalizedEmail = email.toLowerCase(); // Normalize email to lowercase
    const user = await userRepo.findOneBy({ email: normalizedEmail }); // Find user by email
    if (!user) {
      return res
        .status(401)
        .json({ error: "Ugyldige legitimationsoplysninger" }); // No user found
    }

    const matches = await bcrypt.compare(password, user.password_hash); // Verify password
    if (!matches) {
      return res
        .status(401)
        .json({ error: "Ugyldige legitimationsoplysninger" }); // Wrong password
    }

    const token = issueToken(user); // Build token
    setAuthCookie(res, token); // Set cookie for session

    return res.json({ user: sanitizeUser(user), token }); // Return safe user and token
  } catch (err) {
    return res.status(500).json({ error: err.message || "Login mislykkedes" }); // Handle errors
  }
});

router.post("/logout", (req, res) => {
  const config = getConfig();
  res.clearCookie("token", {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAME_SITE,
  }); // Drop auth cookie
  return res.json({ message: "Logged out" }); // Confirm logout
});

router.get("/me", authenticate, (req, res) => {
  return res.json({ user: req.user }); // Return current authenticated user
});

export default router; // Export router for mounting
