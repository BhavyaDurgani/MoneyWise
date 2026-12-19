import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";
import { isDatabaseConfigured } from "@/backend/env";

type DbInstance = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as {
  pool: Pool | undefined;
  db: DbInstance | undefined;
};

export function getDb(): DbInstance {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "Database is not configured. Please set DATABASE_URL in your .env file with a valid Neon PostgreSQL connection string."
    );
  }

  if (!globalForDb.pool) {
    globalForDb.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  if (!globalForDb.db) {
    globalForDb.db = drizzle(globalForDb.pool, { schema });
  }

  return globalForDb.db;
}
