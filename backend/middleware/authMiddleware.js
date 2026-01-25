/**
 * Authentication Middleware
 *
 * Handles JWT token verification and user authentication for protected routes.
 * Supports tokens in Authorization header or cookie.
 */

import jwt from "jsonwebtoken";
import { repositories } from "../utils/repository.js";
import { sanitizeUser } from "../utils/userSanitizer.js";
import { getJwtSecret } from "../utils/configManager.js";

/**
 * extractToken - Get JWT token from request
 * Checks Authorization header first, then cookie
 */
function extractToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    return header.replace("Bearer ", "");
  }
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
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

    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const payload = jwt.verify(token, JWT_SECRET);

    const user = await repositories.User().findOneBy({
      uuid: payload.sub,
    });
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = sanitizeUser(user);
    next();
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

    const token = extractToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const payload = jwt.verify(token, JWT_SECRET);
    const user = await repositories.User().findOneBy({
      uuid: payload.sub,
    });

    req.user = user ? sanitizeUser(user) : null;
  } catch (err) {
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
      return res.status(401).json({ error: "Not authenticated" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
}
