import "dotenv/config";
import { defineConfig, env } from "prisma/config";

/**
 * Prisma 7 Configuration.
 * Configures the schema, database connections, and migrations/seeding hooks.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "npx tsx ./prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL") ?? "mysql://root:password@localhost:3306/placement_pilot_db",
  },
});
