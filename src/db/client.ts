import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: Pool | undefined;
};

/**
 * Build a PostgreSQL connection pool and PrismaPg adapter from DATABASE_URL.
 *
 * Designed for Supabase PostgreSQL (Transaction Pooler on port 6543 with
 * `?pgbouncer=true`) and Vercel serverless functions:
 * - Keeps pool size conservative (`max: 3` in production, `2` in dev) to stay
 *   well within Supabase Free Tier connection limits.
 * - Configures TLS automatically for remote hosts (Supabase) while allowing
 *   non-SSL local connections when `localhost` / `127.0.0.1` or `sslmode=disable`.
 */
function buildAdapter(): PrismaPg {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL environment variable is missing. " +
        "Set it in .env locally or in Vercel -> Project Settings -> Environment Variables."
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(databaseUrl);
  } catch {
    throw new Error(
      "DATABASE_URL is not a valid URL. " +
        "Expected format: postgresql://user:password@host:port/database"
    );
  }

  const params = parsedUrl.searchParams;
  const sslMode = params.get("sslmode");
  const isLocalHost =
    parsedUrl.hostname === "localhost" || parsedUrl.hostname === "127.0.0.1";

  const useSsl =
    sslMode === "disable"
      ? false
      : sslMode === "require" ||
          sslMode === "verify-ca" ||
          sslMode === "verify-full" ||
          params.get("ssl") === "true" ||
          !isLocalHost;

  const maxConnections =
    process.env.NODE_ENV === "production"
      ? Number(process.env.DB_POOL_SIZE ?? 3)
      : 2;

  const pool =
    globalForPrisma.pgPool ??
    new Pool({
      host: parsedUrl.hostname,
      port: parsedUrl.port ? parseInt(parsedUrl.port, 10) : 5432,
      user: decodeURIComponent(parsedUrl.username),
      password: decodeURIComponent(parsedUrl.password),
      database: parsedUrl.pathname.replace(/^\//, ""),
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      max: maxConnections,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 30_000,
    });

  globalForPrisma.pgPool = pool;

  return new PrismaPg(pool);
}

let prismaInstance: PrismaClient;

if (typeof window === "undefined") {
  // Server-side only — never executed in the browser bundle.
  try {
    const adapter = buildAdapter();
    prismaInstance = globalForPrisma.prisma ?? new PrismaClient({ adapter });
    globalForPrisma.prisma = prismaInstance;
  } catch (error) {
    console.error("[db/client] Failed to initialise Prisma client:", error);
    throw error;
  }
} else {
  // Client-side build placeholder — db must never be called in browser code.
  prismaInstance = null as unknown as PrismaClient;
}

export const db = prismaInstance;
