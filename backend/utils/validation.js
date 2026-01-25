/**
 * Validation Utility Functions
 * Centralized input validation for common patterns
 */

/**
 * Validate email format
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate that content is not empty or just whitespace
 */
export function isValidContent(content) {
  return content && content.trim().length > 0;
}

/**
 * Simple HTML sanitization - strips all HTML tags and script content
 */
export function sanitizeHTML(text) {
  if (!text) return text;
  // Remove script tag content first, then remove all tags
  return text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<[^>]*>/g, "");
}

/**
 * Parse integer array from various input formats
 * Supports: raw arrays, JSON strings, comma-separated strings, single values
 */
export function parseIntArray(value) {
  if (!value) return [];
  if (Array.isArray(value))
    return value
      .map((v) => parseInt(v, 10))
      .filter((v) => !isNaN(v))
      .sort((a, b) => a - b);

  if (typeof value === "string") {
    const trimmed = value.trim();

    // Check for JSON array format FIRST
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .map((v) => parseInt(v, 10))
            .filter((v) => !isNaN(v))
            .sort((a, b) => a - b);
        }
      } catch (e) {
        return [];
      }
    }

    // Then support comma-separated query strings (e.g., "1,2,3")
    if (trimmed.includes(",")) {
      return trimmed
        .split(",")
        .map((v) => parseInt(v.trim(), 10))
        .filter((v) => !isNaN(v))
        .sort((a, b) => a - b);
    }

    // Try to parse as single integer
    const single = parseInt(trimmed, 10);
    if (!isNaN(single)) {
      return [single];
    }
  }

  return [];
}

/**
 * Parse text array from various input formats
 * Supports: raw arrays, JSON strings, comma-separated strings, single values
 */
export function parseTextArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((v) => (v ?? "").toString().trim())
      .filter((v) => v.length > 0);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    // If it's a JSON array string
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .map((v) => (v ?? "").toString().trim())
            .filter((v) => v.length > 0);
        }
      } catch (e) {
        // fall through to CSV parsing
      }
    }
    // Comma-separated string
    if (trimmed.includes(",")) {
      return trimmed
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v.length > 0);
    }
    // Single string
    return trimmed.length ? [trimmed] : [];
  }
  return [];
}

/**
 * Validate required fields in an object
 * Returns error message if any fields are missing or empty
 */
export function validateRequired(obj, fields) {
  for (const field of fields) {
    const value = obj[field];
    if (value === undefined || value === null || value === "") {
      return `${field} is required`;
    }
  }
  return null;
}
