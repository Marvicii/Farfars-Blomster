/**
 * API Service Module
 *
 * Centralized API communication layer with reusable fetch wrapper and organized
 * API endpoint methods. Handles error handling, credentials, and request formatting.
 */

// Backend API base URL - from env var or localhost default
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5038";

/**
 * apiFetch - Generic fetch wrapper with error handling
 *
 * Features:
 * - Automatically adds JSON headers
 * - Includes credentials (cookies) for auth
 * - Throws descriptive errors on failure
 * - Provides helpful message if backend is unreachable
 */
async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    // Make fetch request with merged options
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include", // Include cookies for authentication
      ...options,
    });

    // Check if response was successful
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    // Parse and return JSON response
    return await response.json();
  } catch (error) {
    // Friendly error if backend is not reachable
    if (error.message === "Failed to fetch") {
      throw new Error(
        "Unable to connect to backend server. Make sure it is running on " +
          API_BASE_URL
      );
    }
    console.error(`API request failed: ${endpoint}`, error);
    throw error;
  }
}

/**
 * Products API - All product-related endpoints
 *
 * Methods handle product CRUD operations and filtering
 */
export const productsAPI = {
  /**
   * Get all products with optional filters
   * Params: sort (newest/oldest), events (array), search (string)
   */
  getAll: (params = {}) => {
    // Build query string from filter parameters
    const query = new URLSearchParams();
    if (params.sort) query.append("sort", params.sort);
    if (params.events && params.events.length)
      query.append("events", params.events.join(","));
    if (params.search) query.append("search", params.search);

    const qs = query.toString();
    return apiFetch(`/api/products${qs ? `?${qs}` : ""}`);
  },

  // Get single product by ID
  getById: (id) => apiFetch(`/api/products/${id}`),

  // Get oldest product images for all default events
  getDefaultEventImages: () => apiFetch(`/api/products/events/oldest-images`),

  // Get oldest product image for a specific event
  getOldestImageByEvent: (eventName) =>
    apiFetch(
      `/api/products/event/${encodeURIComponent(eventName)}/oldest-image`
    ),

  // Get list of all available event names
  getEventNames: () => apiFetch(`/api/products/event_names`),

  // Create new product
  create: (productData) =>
    apiFetch("/api/products", {
      method: "POST",
      body: JSON.stringify(productData),
    }),

  // Update existing product
  update: (id, productData) =>
    apiFetch(`/api/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(productData),
    }),

  // Delete product
  delete: (id) =>
    apiFetch(`/api/products/${id}`, {
      method: "DELETE",
    }),
};

/**
 * Store Information API - Store details and configuration
 */
export const storeInformationAPI = {
  // Get store contact info and opening hours
  getOpeningAndContact: () =>
    apiFetch(`/api/store-information/contact-and-opening-hours`),

  // Get basic store information
  getBasic: () => apiFetch(`/api/store-information/basic`),

  // Get social media URLs
  getSocialMedias: () => apiFetch(`/api/store-information/social-medias`),
};

// Export the base URL if needed elsewhere in the app
export { API_BASE_URL };
