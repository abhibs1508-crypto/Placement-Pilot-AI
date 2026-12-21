import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * Prisma 7 Configuration for Supabase PostgreSQL.
 * - Uses DIRECT_URL (Session Pooler, port 5432) for migrations when available.
 * - Falls back to DATABASE_URL (Transaction Pooler, port 6543) if DIRECT_URL is unset.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "npx tsx ./prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
