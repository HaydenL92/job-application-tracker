import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const now = await prisma.$queryRaw`SELECT NOW()`;
  console.log("✅ DB connected, current time is:", now);
}

main()
  .catch((e) => console.error("❌ Error:", e))
  .finally(() => prisma.$disconnect());
