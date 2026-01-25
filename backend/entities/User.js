/**
 * User Entity
 *
 * Defines the User database schema for staff authentication.
 * Stores user credentials, UUID, and role information.
 */

import { EntitySchema } from "typeorm";

export const UserSchema = new EntitySchema({
  name: "User", // Entity class name
  tableName: "users", // PostgreSQL table name
  columns: {
    // Primary key - numeric ID for internal database relationships
    id: {
      primary: true,
      type: "int",
      generated: true,
    },

    // Public UUID - used in JWT tokens instead of numeric ID for security
    // Stable identifier even if database records change
    uuid: {
      type: "uuid",
      generated: "uuid", // Let TypeORM generate UUID
      default: () => "gen_random_uuid()", // PostgreSQL UUID generation function
    },

    // Staff member name
    name: {
      type: "text",
      nullable: false,
    },

    // Email - used for login (must be unique)
    email: {
      type: "text",
      unique: true,
      nullable: false,
    },

    // Bcrypt hashed password (never store plaintext!)
    password_hash: {
      type: "text",
      nullable: false,
    },

    // User role for authorization - determines permissions
    // Examples: "user", "admin", "staff"
    role: {
      type: "text",
      nullable: false,
      default: "user",
    },
  },
});
