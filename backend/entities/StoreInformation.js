/**
 * Store Information Entity
 *
 * Defines the StoreInformation database schema using TypeORM EntitySchema.
 * Stores all public store metadata including contact info, hours, and social links.
 */

import { EntitySchema } from "typeorm";

export const StoreInformationSchema = new EntitySchema({
  name: "StoreInformation",
  tableName: "store_info",
  columns: {
    // Primary key - auto-incrementing integer
    id: { primary: true, type: "int", generated: true },

    // Store name (defaults to "Farfars Blomster")
    store_name: {
      type: "varchar",
      length: 255,
      nullable: false,
      default: "Farfars Blomster",
    },

    // Contact phone number
    phone: { type: "varchar", length: 50, nullable: true },

    // Contact email address
    email: { type: "varchar", length: 255, nullable: true },

    // Street address
    address: { type: "text", nullable: true },

    // City name
    city: { type: "varchar", length: 100, nullable: true },

    // Postal code
    postal_code: { type: "varchar", length: 20, nullable: true },

    // Country (defaults to "Danmark")
    country: {
      type: "varchar",
      length: 100,
      nullable: true,
      default: "Danmark",
    },

    // CVR number (Danish business registration)
    cvr: { type: "varchar", length: 50, nullable: true },

    // Opening hours stored as JSON (e.g., {Mon: "10-18", Tue: "10-18"})
    opening_hours: { type: "jsonb", nullable: true, default: "'{}'" },

    // Social media links
    facebook_url: { type: "text", nullable: true },
    instagram_url: { type: "text", nullable: true },
    tiktok_url: { type: "text", nullable: true },
    twitter_url: { type: "text", nullable: true },

    // Store description/about text
    description: { type: "text", nullable: true },

    // URL to store's main image/logo
    store_image_url: { type: "text", nullable: true },

    // Last updated timestamp
    updated_at: { type: "timestamp", default: "CURRENT_TIMESTAMP" },
  },
});
