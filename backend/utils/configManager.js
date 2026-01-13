/**
 * Configuration Manager
 * Centralized environment variable management
 * Read at request time (not import time) to pick up latest env changes
 */

/**
 * Get JWT configuration from environment
 */
export function getJwtConfig() {
  return {
    JWT_SECRET: process.env.JWT_SECRET,
    TOKEN_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
    COOKIE_SECURE: process.env.NODE_ENV === "production",
    COOKIE_SAME_SITE: process.env.NODE_ENV === "production" ? "none" : "lax",
    COOKIE_MAX_AGE: 7 * 24 * 60 * 60 * 1000,
  };
}

/**
 * Get JWT secret, throw error if not configured
 */
export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET not configured");
  }
  return secret;
}

/**
 * Check if Stripe is properly configured
 */
export function isStripeConfigured() {
  const key = process.env.STRIPE_SECRET_KEY;
  return key && key !== "sk_test_your_stripe_secret_key_here";
}

/**
 * Get Stripe secret key, throw error if not configured
 */
export function getStripeKey() {
  if (!isStripeConfigured()) {
    throw new Error("STRIPE_SECRET_KEY not configured");
  }
  return process.env.STRIPE_SECRET_KEY;
}

/**
 * Get frontend URL for redirects
 */
export function getFrontendUrl() {
  return process.env.FRONTEND_URL || "http://localhost:3000";
}

/**
 * Check if running in local/development mode
 */
export function isLocalMode() {
  return process.env.NODE_ENV !== "production";
}
