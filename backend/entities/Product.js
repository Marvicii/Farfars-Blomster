/**
 * Product Entity
 *
 * Defines the Product database schema using TypeORM EntitySchema.
 * Stores product information including name, price points, events, and images.
 */

import { EntitySchema } from "typeorm";

export const ProductSchema = new EntitySchema({
  name: "Product", // Entity class name
  tableName: "products", // PostgreSQL table name
  columns: {
    // Primary key - auto-incrementing integer
    id: {
      primary: true,
      type: "int",
      generated: true,
    },

    // Product name/title
    name: {
      type: "varchar",
      length: 255,
      nullable: false,
    },

    // Product description/details
    description: {
      type: "text",
      nullable: true,
    },

    // Array of price points (different prices for different quantities/options)
    price_points: {
      type: "int",
      array: true,
      default: "'{}'",
      nullable: true,
    },

    // Event categories this product belongs to (Wedding, Funeral, etc)
    events: {
      type: "text",
      array: true,
      default: "'{}'",
      nullable: true,
    },

    // IDs of add-on products available for this product
    added_product: {
      type: "int",
      array: true,
      default: "'{}'",
      nullable: true,
    },

    // Timestamp when product was created (auto-set)
    created_at: {
      type: "timestamp",
      createDate: true,
      default: "CURRENT_TIMESTAMP",
    },

    // URL for product thumbnail image
    thumbnail_url: {
      type: "text",
      nullable: true,
    },

    // JSON array of all product image URLs
    image_urls: {
      type: "jsonb",
      nullable: true,
      default: "'[]'",
    },

    // Boolean flag: allow customers to buy multiple units?
    // Set to false if customers can only buy 1 of this product
    multiplePurchase: {
      type: "boolean",
      nullable: false,
      default: false,
    },
  },
});
