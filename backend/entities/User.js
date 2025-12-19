import { EntitySchema } from "typeorm"; // TypeORM schema helper

export const UserSchema = new EntitySchema({
  name: "User", // Entity name
  tableName: "users", // Backing table
  columns: {
    id: { primary: true, type: "int", generated: true }, // Auto-increment id
    uuid: {
      type: "uuid", // Public UUID for tokens/relations
      generated: "uuid", // Let DB generate UUID
      default: () => "gen_random_uuid()", // Postgres default generator
    },
    name: { type: "text", nullable: false }, // Worker name
    email: { type: "text", unique: true, nullable: false }, // Unique login email
    password_hash: { type: "text", nullable: false }, // Hashed password
    role: { type: "text", nullable: false, default: "user" }, // Role for authorization
  },
});
