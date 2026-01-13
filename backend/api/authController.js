/**
 * Authentication Controller
 *
 * Handles user authentication and authorization:
 * - User registration with automatic first-user admin promotion
 * - User login with JWT token issuance
 * - Logout with cookie clearing
 * - Current user data retrieval
 * - JWT token management and cookie configuration
 */

import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { repositories } from "../utils/repository.js";
import { sanitizeUser } from "../utils/userSanitizer.js";
import { getJwtConfig, getJwtSecret } from "../utils/configManager.js";
import { authenticate, attachUser } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * issueToken - Create a JWT token for a user
 * Includes user UUID and role in token payload
 * @param {Object} user - User object with uuid and role properties
 * @returns {string} Signed JWT token
 */
function issueToken(user) {
  const config = getJwtConfig();
  const secret = getJwtSecret();
  return jwt.sign({ sub: user.uuid, role: user.role }, secret, {
    expiresIn: config.TOKEN_EXPIRES_IN,
  });
}

/**
 * setAuthCookie - Set authentication token as HTTP cookie
 * Uses secure, httpOnly, sameSite settings to prevent XSS attacks
 * @param {Object} res - Express response object
 * @param {string} token - JWT token to set as cookie
 */
function setAuthCookie(res, token) {
  const config = getJwtConfig();
  res.cookie("token", token, {
    httpOnly: true, // Prevents JavaScript access (XSS protection)
    secure: config.COOKIE_SECURE, // HTTPS only in production
    sameSite: config.COOKIE_SAME_SITE, // CSRF protection
    maxAge: config.COOKIE_MAX_AGE, // Expiration time in milliseconds
  });
}

/**
 * POST /register - Create a new user account
 * First user becomes admin, subsequent users are regular users
 * Validates email uniqueness and password requirements
 */
router.post("/register", attachUser, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required" });
    }

    const userRepo = repositories.User();
    const normalizedEmail = email.toLowerCase();
    const existing = await userRepo.findOneBy({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: "User already exists" });
    }

    const userCount = await userRepo.count();
    const creatingFirstUser = userCount === 0;

    if (!creatingFirstUser) {
      if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ error: "Only admins can create users" });
      }
    }

    const assignedRole = creatingFirstUser ? "admin" : role || "user";
    const password_hash = await bcrypt.hash(password, 10);
    const newUser = userRepo.create({
      name,
      email: normalizedEmail,
      password_hash,
      role: assignedRole,
    });
    const saved = await userRepo.save(newUser);

    const token = issueToken(saved);
    setAuthCookie(res, token);

    return res.status(201).json({ user: sanitizeUser(saved), token });
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Failed to register user" });
  }
});

/**
 * POST /login - Authenticate user with email and password
 * Issues JWT token and sets authentication cookie on successful login
 * Email comparison is case-insensitive
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ error: "Email og Kodeord er påkrævet" });
    }

    const userRepo = repositories.User();
    // Normalize email to lowercase for consistent comparison
    const normalizedEmail = email.toLowerCase();
    const user = await userRepo.findOneBy({ email: normalizedEmail });
    if (!user) {
      return res
        .status(401)
        .json({ error: "Ugyldige legitimationsoplysninger" });
    }

    // Verify password hash using bcrypt
    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      return res
        .status(401)
        .json({ error: "Ugyldige legitimationsoplysninger" });
    }

    const token = issueToken(user);
    setAuthCookie(res, token);

    return res.json({ user: sanitizeUser(user), token });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Login mislykkedes" });
  }
});

router.post("/logout", (req, res) => {
  const config = getJwtConfig();
  res.clearCookie("token", {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAME_SITE,
  });
  return res.json({ message: "Logged out" });
});

router.get("/me", authenticate, (req, res) => {
  return res.json({ user: req.user });
});

export default router; // Export router for mounting
