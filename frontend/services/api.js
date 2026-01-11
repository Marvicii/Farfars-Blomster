const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5038";

// Generic fetch wrapper with error handling
async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include",
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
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

// Products API
export const productsAPI = {
  // Get all products with optional filters
  getAll: (params = {}) => {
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

  getEventNames: () => apiFetch(`/api/products/event_names`),

  // Create new product
  create: (productData) =>
    apiFetch("/api/products", {
      method: "POST",
      body: JSON.stringify(productData),
    }),

  // Update product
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

// Store Information API
export const storeInformationAPI = {
  // Get store contact + opening hours
  getOpeningAndContact: () =>
    apiFetch(`/api/store-information/contact-and-opening-hours`),

  // Get basic store information
  getBasic: () => apiFetch(`/api/store-information/basic`),
};

// Export the base URL if needed elsewhere
export { API_BASE_URL };
