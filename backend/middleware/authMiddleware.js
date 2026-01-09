import jwt from "jsonwebtoken"; // JSON Web Token library for signing/verifying tokens
import { AppDataSource } from "../db/typeorm.js"; // TypeORM data source to fetch users

function getJwtSecret() {
  return process.env.JWT_SECRET; // Read at request-time to avoid stale env
}

function extractToken(req) {
  const header = req.headers.authorization; // Read Authorization header
  if (header && header.startsWith("Bearer ")) {
    return header.replace("Bearer ", ""); // Strip Bearer prefix to get token
  }
  if (req.cookies && req.cookies.token) {
    return req.cookies.token; // Fall back to token stored in cookie
  }
  return null; // No token found
}

export async function authenticate(req, res, next) {
  try {
    const JWT_SECRET = getJwtSecret();
    if (!JWT_SECRET) {
      return res.status(500).json({ error: "JWT_SECRET not configured" }); // Fail fast if secret missing
    }
    const token = extractToken(req); // Grab token from header or cookie
    if (!token) {
      return res.status(401).json({ error: "Not authenticated" }); // Require auth for protected routes
    }
    const payload = jwt.verify(token, JWT_SECRET); // Verify and decode token
    const user = await AppDataSource.getRepository("User").findOneBy({
      uuid: payload.sub,
    }); // Look up user by UUID
    if (!user) {
      return res.status(401).json({ error: "User not found" }); // Token valid but user missing
    }
    req.user = {
      id: user.id, // numeric primary key
      uuid: user.uuid, // stable UUID used in tokens
      name: user.name, // worker name
      email: user.email, // worker email
      role: user.role, // role used for authorization
    };
    next(); // Continue to route handler
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" }); // Token verification failed
  }
}

export async function attachUser(req, res, next) {
  try {
    const JWT_SECRET = getJwtSecret();
    if (!JWT_SECRET) {
      req.user = null; // Secret missing means we cannot decode tokens
      return next();
    }
    const token = extractToken(req); // Pull token if present
    if (!token) {
      req.user = null; // No token so no user attached
      return next();
    }
    const payload = jwt.verify(token, JWT_SECRET); // Decode token
    const user = await AppDataSource.getRepository("User").findOneBy({
      uuid: payload.sub,
    }); // Fetch user
    req.user = user
      ? {
          id: user.id,
          uuid: user.uuid,
          name: user.name,
          email: user.email,
          role: user.role,
        } // Attach sanitized user
      : null; // If not found keep null
  } catch (err) {
    req.user = null; // On errors, do not break public routes
  }
  return next(); // Move to next middleware/handler
}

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
