import "reflect-metadata";
import { DataSource } from "typeorm";
import { ProductSchema } from "../entities/Product.js";
import { StoreInformationSchema } from "../entities/StoreInformation.js";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.PGHOST || "localhost",
  port: parseInt(process.env.PGPORT) || 5432,
  username: process.env.PGUSER || "postgres",
  password: "NewPassword123!",
  database: process.env.PGDATABASE || "postgres",
  entities: [ProductSchema, StoreInformationSchema],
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
