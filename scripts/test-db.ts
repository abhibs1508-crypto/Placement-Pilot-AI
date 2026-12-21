import "dotenv/config";
import { db as prisma } from "../src/db/client";

async function main() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  console.log(`Connected to PostgreSQL. Found ${users.length} user(s).`);
}

main()
  .catch((e) => {
    console.error("Database connectivity test failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
