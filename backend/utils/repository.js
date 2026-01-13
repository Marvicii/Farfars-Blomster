/**
 * Repository Shortcuts
 * Reduces repetitive AppDataSource.getRepository() calls
 */

import { AppDataSource } from "../db/typeorm.js";

export const repositories = {
  User: () => AppDataSource.getRepository("User"),
  Product: () => AppDataSource.getRepository("Product"),
  Order: () => AppDataSource.getRepository("Order"),
  StoreInformation: () => AppDataSource.getRepository("StoreInformation"),
  Note: () => AppDataSource.getRepository("Note"),
};

/**
 * Shorthand: repositories.User().find()
 * Instead of: AppDataSource.getRepository("User").find()
 */
