import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

let prismaInstance: PrismaClient;

if (typeof window === "undefined") {
  // Database connection is only instantiated server-side
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is missing.");
  }

  // Parse the mysql:// connection string
  try {
    const parsedUrl = new URL(databaseUrl);
    
    const adapter = new PrismaMariaDb({
      host: parsedUrl.hostname || "localhost",
      port: parsedUrl.port ? parseInt(parsedUrl.port, 10) : 3306,
      user: parsedUrl.username,
      password: decodeURIComponent(parsedUrl.password),
      database: parsedUrl.pathname.replace(/^\//, ""),
      connectionLimit: process.env.NODE_ENV === "production" ? 20 : 5,
    });

    prismaInstance = globalForPrisma.prisma ?? new PrismaClient({ adapter });

    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = prismaInstance;
    }
} catch (error) {
  console.error("Failed to parse DATABASE_URL connection string:", error);
  throw error;
}
} else {
  // Placeholder client for build compiler warnings on edge client loads
  prismaInstance = null as any;
}

export const db = prismaInstance;
