/**
 * Note Entity
 *
 * Defines the Note database schema using TypeORM EntitySchema.
 * Stores worker notes - temporary internal notes that expire after 2 months.
 */

import { EntitySchema } from "typeorm";

export const NoteSchema = new EntitySchema({
  name: "Note",
  tableName: "notes",
  columns: {
    // Primary key - auto-incrementing integer
    id: {
      primary: true,
      type: "int",
      generated: true,
    },

    // User ID who created the note
    user_id: {
      type: "int",
      nullable: false,
    },

    // Note text content
    content: {
      type: "text",
      nullable: false,
    },

    // Creation timestamp (auto-set)
    created_at: {
      type: "timestamp",
      default: "CURRENT_TIMESTAMP",
    },

    // Last updated timestamp (auto-updated on changes)
    // Notes older than 2 months are automatically deleted by the API
    updated_at: {
      type: "timestamp",
      default: "CURRENT_TIMESTAMP",
      onUpdate: "CURRENT_TIMESTAMP",
    },
  },
});
