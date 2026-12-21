/**
 * Compatibility shim — consolidates all Prisma imports onto the single
 * canonical client defined in @/db/client.
 *
 * Previously this file created a second, independent PrismaClient instance
 * (with its own connection pool and NO SSL config), which caused duplicate
 * pools and connection failures against Aiven.
 *
 * Any file that imports `prisma` from here now receives the same singleton
 * as files that import `db` from @/db/client.
 */
export { db as prisma } from "@/db/client";
