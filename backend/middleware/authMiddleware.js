/**
 * Authentication Middleware
 *
 * Handles JWT token verification and user authentication for protected routes.
 * Supports tokens in Authorization header or cookie.
 */

import jwt from "jsonwebtoken";
import { AppDataSource } from "../db/typeorm.js";

/**
 * getJwtSecret - Get JWT secret from environment
 * Read at request time (not import time) to pick up latest env changes
 */
function getJwtSecret() {
  return process.env.JWT_SECRET;
}

/**
 * extractToken - Get JWT token from request
 * Checks Authorization header first, then cookie
 */
function extractToken(req) {
  // Check Authorization header (Bearer <token>)
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    return header.replace("Bearer ", ""); // Strip "Bearer " prefix
  }
  // Fall back to token in cookie
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  // No token found
  return null;
}

/**
 * authenticate - Middleware to require valid JWT token
 *
 * Verifies token and attaches user to req.user
 * Rejects request if token invalid or missing
 *
 * Used for: Protected routes that require authentication
 */
export async function authenticate(req, res, next) {
  try {
    const JWT_SECRET = getJwtSecret();
    if (!JWT_SECRET) {
      return res.status(500).json({ error: "JWT_SECRET not configured" });
    }

    // Extract token from request
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // Verify and decode token
    const payload = jwt.verify(token, JWT_SECRET);

    // Look up user by UUID from token
    const user = await AppDataSource.getRepository("User").findOneBy({
      uuid: payload.sub,
    });
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    // Attach sanitized user to request
    req.user = {
      id: user.id,
      uuid: user.uuid,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next(); // Continue to route handler
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

/**
 * attachUser - Optional middleware to attach user if token present
 *
 * Does NOT reject if token missing (unlike authenticate)
 * Sets req.user to null if no valid token
 *
 * Used for: Routes that work for both authenticated and unauthenticated users
 */
export async function attachUser(req, res, next) {
  try {
    const JWT_SECRET = getJwtSecret();
    if (!JWT_SECRET) {
      req.user = null;
      return next();
    }

    // Extract token if present
    const token = extractToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    // Decode token and fetch user
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await AppDataSource.getRepository("User").findOneBy({
      uuid: payload.sub,
    });

    // Attach user if found, otherwise null
    req.user = user
      ? {
          id: user.id,
          uuid: user.uuid,
          name: user.name,
          email: user.email,
          role: user.role,
        }
      : null;
  } catch (err) {
    // Silently fail - don't break public routes
    req.user = null;
  }
  return next();
}

/**
 * requireRole - Middleware to check user role
 * Returns 403 Forbidden if user role not in allowed list
 *
 * Usage: app.get('/admin', requireRole('admin'), handler)
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" }); // Must be logged in
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" }); // Role not allowed
    }
    next(); // Authorized, continue
  };
}
