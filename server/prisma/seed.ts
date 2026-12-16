import "dotenv/config";
import { createPrismaClient } from "../src/db/prisma.js";
import { seedReferenceData } from "../src/db/reference-data.js";

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Add it to server/.env.");
  }

  const prisma = createPrismaClient(url);
  try {
    const counts = await seedReferenceData(prisma);
    process.stdout.write(
      `Seeded reference data: ${counts.categories} categories, ${counts.skills} skills.\n`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  process.stderr.write(`${String(error)}\n`);
  process.exitCode = 1;
});
