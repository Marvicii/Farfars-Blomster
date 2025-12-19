import express from "express"; // Router factory
import bcrypt from "bcryptjs"; // Password hashing library
import jwt from "jsonwebtoken"; // JWT signing/verifying
import { AppDataSource } from "../db/typeorm.js"; // TypeORM data source
import { authenticate, attachUser } from "../middleware/authMiddleware.js"; // Auth helpers

const router = express.Router(); // Create an Express router

// Read JWT config when used, not at import time

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d"; // Token lifetime
const COOKIE_SECURE = process.env.NODE_ENV === "production"; // Only secure cookies in prod
const COOKIE_SAME_SITE = COOKIE_SECURE ? "none" : "lax"; // SameSite policy based on env
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days // Cookie lifetime in ms

function issueToken(user) {
  const JWT_SECRET = getJwtSecret();
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET not configured"); // Cannot sign token without secret
  }
  return jwt.sign({ sub: user.uuid, role: user.role }, JWT_SECRET, {
    expiresIn: TOKEN_EXPIRES_IN,
  }); // Sign token with subject and role
}

function setAuthCookie(res, token) {
  res.cookie("token", token, {
    httpOnly: true, // Mitigate XSS
    secure: COOKIE_SECURE, // HTTPS-only in production
    sameSite: COOKIE_SAME_SITE, // Cross-site setting for frontend
    maxAge: COOKIE_MAX_AGE, // Cookie validity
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
    const { name, email, password, role } = req.body; // Registration payload
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required" }); // Basic validation
    }

    const userRepo = AppDataSource.getRepository("User"); // Repo handle
    const existing = await userRepo.findOneBy({ email }); // Enforce unique email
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
    if (!JWT_SECRET) {
      return res.status(500).json({ error: "JWT_SECRET not configured" }); // Ensure secret exists
    }

    const password_hash = await bcrypt.hash(password, 10); // Hash password
    const newUser = userRepo.create({
      name,
      email,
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
    const { email, password } = req.body; // Login payload
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" }); // Validate input
    }
    if (!JWT_SECRET) {
      return res.status(500).json({ error: "JWT_SECRET not configured" }); // Secret needed to sign tokens
    }

    const userRepo = AppDataSource.getRepository("User"); // Repo handle
    const user = await userRepo.findOneBy({ email }); // Find user by email
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" }); // No user found
    }

    const matches = await bcrypt.compare(password, user.password_hash); // Verify password
    if (!matches) {
      return res.status(401).json({ error: "Invalid credentials" }); // Wrong password
    }

    const token = issueToken(user); // Build token
    setAuthCookie(res, token); // Set cookie for session

    return res.json({ user: sanitizeUser(user), token }); // Return safe user and token
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to login" }); // Handle errors
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: COOKIE_SAME_SITE,
  }); // Drop auth cookie
  return res.json({ message: "Logged out" }); // Confirm logout
});

router.get("/me", authenticate, (req, res) => {
  return res.json({ user: req.user }); // Return current authenticated user
});

export default router; // Export router for mounting
