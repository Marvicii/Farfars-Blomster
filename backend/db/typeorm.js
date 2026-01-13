import "reflect-metadata";
import { DataSource } from "typeorm";
import { ProductSchema } from "../entities/Product.js"; // Products entity
import { StoreInformationSchema } from "../entities/StoreInformation.js"; // Store info entity
import { UserSchema } from "../entities/User.js"; // Worker accounts entity
import { OrderSchema } from "../entities/Order.js"; // Orders entity
import { NoteSchema } from "../entities/Note.js"; // Worker notes entity

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.PGHOST || "localhost",
  port: parseInt(process.env.PGPORT) || 5432,
  username: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD || "NewPassword123!", // Use env password when provided
  database: process.env.PGDATABASE || "postgres",
  entities: [
    ProductSchema,
    StoreInformationSchema,
    UserSchema,
    OrderSchema,
    NoteSchema,
  ], // Register all schemas
  synchronize: false,
  logging: true,
});

export async function initializeDatabase() {
  try {
    await AppDataSource.initialize();
    console.log("TypeORM database connection initialized");
  } catch (error) {
    console.error("Error initializing database:", error);
    throw error;
  }
}
