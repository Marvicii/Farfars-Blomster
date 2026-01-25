/**
 * Order Entity
 *
 * Defines the Order database schema using TypeORM EntitySchema.
 * Stores customer orders including products, delivery info, and payment status.
 */

import { EntitySchema } from "typeorm"; // TypeORM schema helper

export const OrderSchema = new EntitySchema({
  name: "Order", // Entity name
  tableName: "orders", // Backing table
  columns: {
    // Primary key - auto-incrementing integer
    id: { primary: true, type: "int", generated: true },

    // UUID of user who placed the order (optional for guest orders)
    user_id: { type: "uuid", nullable: true },

    // JSON array of line items: [{id, quantity, name, price}, ...]
    products: { type: "jsonb", nullable: false, default: "'[]'" },

    // Total order amount (currency: DKK)
    total_amount: { type: "numeric", precision: 10, scale: 2, nullable: true },

    // Order creation timestamp
    created_at: { type: "timestamp", default: "CURRENT_TIMESTAMP" },

    // Whether order includes delivery
    delivery: { type: "boolean", default: false },

    // When the order was delivered
    delivered_at: { type: "timestamp", nullable: true },

    // Delivery address if applicable
    delivery_address: { type: "text", nullable: true },

    // Customer information: {name, email, phone, etc}
    customer_info: { type: "jsonb", nullable: true },

    // Delivery status: registered, processing, shipped, delivered, etc
    delivery_status: {
      type: "text",
      nullable: false,
      default: "registered",
    },
  },
});
