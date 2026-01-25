/**
 * Database Connection
 *
 * Establishes PostgreSQL connection using pg library.
 * Reads credentials from environment variables.
 * Supports both local and remote database connections.
 */

import "dotenv/config";
import pkg from "pg";

const { Pool } = pkg;

// ============================================
// Database Pool Configuration
// ============================================

/**
 * PostgreSQL connection pool
 * Reads credentials from environment variables:
 * - PGHOST: Database server host
 * - PGPORT: Database server port
 * - PGUSER: Database user
 * - PGPASSWORD: User password
 * - PGDATABASE: Database name to connect to
 */
const pool = new Pool({
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
});

// ============================================
// Connection Management
// ============================================

/**
 * Connect to PostgreSQL database
 *
 * Detects whether connecting to local or remote database
 * based on PGHOST environment variable.
 *
 * Throws: Error if connection fails (exits process)
 */
export async function connectToDatabase() {
  try {
    if (process.env.PGHOST == null || process.env.PGHOST == "localhost") {
      console.log("Connecting to local Postgres database...");
      await pool.connect();
      console.log("Connected to local Postgres database");
      return;
    } else {
      console.log("Connecting to remote Postgres database...");
      await pool.connect();
      console.log("Connected to remote Postgres database");
      return;
    }
  } catch (err) {
    console.error("Failed to connect to database:", err);
    process.exit(1);
  }
}

/**
 * Disconnect from PostgreSQL database
 * Closes all connections in the pool
 */
export async function disconnectFromDatabase() {
  await pool.end();
  console.log("Disconnected from database");
}

// Export pool for direct query execution
export { pool };
