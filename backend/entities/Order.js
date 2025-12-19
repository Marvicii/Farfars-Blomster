import { EntitySchema } from "typeorm"; // TypeORM schema helper

export const OrderSchema = new EntitySchema({
  name: "Order", // Entity name
  tableName: "orders", // Backing table
  columns: {
    id: { primary: true, type: "int", generated: true }, // Auto-increment id
    user_id: { type: "uuid", nullable: true }, // Optional UUID of placing user
    products: { type: "jsonb", nullable: false, default: "'[]'" }, // Line items payload
    total_amount: { type: "numeric", precision: 10, scale: 2, nullable: true }, // Order total
    created_at: { type: "timestamp", default: "CURRENT_TIMESTAMP" }, // Creation timestamp
    delivery: { type: "boolean", default: false }, // Delivery flag
    delivered_at: { type: "timestamp", nullable: true }, // When delivered
    delivery_address: { type: "text", nullable: true }, // Address for delivery
  },
});
