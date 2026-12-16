import "dotenv/config";
import { createPrismaClient } from "../../src/db/prisma.js";

const testUrl = process.env.TEST_DATABASE_URL;

if (!testUrl) {
  throw new Error("TEST_DATABASE_URL is not set. Add it to server/.env before running test:db.");
}

const databaseName = new URL(testUrl).pathname.replace(/^\//, "");

// These tests truncate every table. Refuse to run against anything that does not look like a test database.
if (!/test/i.test(databaseName)) {
  throw new Error(
    `Refusing to run destructive tests against "${databaseName}". The database name must contain "test".`,
  );
}

if (process.env.DATABASE_URL === testUrl) {
  throw new Error("TEST_DATABASE_URL must not be the same as DATABASE_URL.");
}

export const prisma = createPrismaClient(testUrl);

const APPEND_ONLY_TABLES = ["ApplicationStatusHistory", "ApplicationNote", "AuditLog"] as const;

/**
 * Empties every application table. Append-only tables have their triggers disabled
 * only for the duration of the truncate, inside one transaction, then re-enabled.
 */
export async function resetDatabase(): Promise<void> {
  const rows = await prisma.$queryRaw<Array<{ tablename: string }>>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;

  if (rows.length === 0) {
    throw new Error("No tables found. Run the migrations against the test database first.");
  }

  const tables = rows.map((row) => `"${row.tablename}"`).join(", ");

  await prisma.$transaction([
    ...APPEND_ONLY_TABLES.map((table) =>
      prisma.$executeRawUnsafe(`ALTER TABLE "${table}" DISABLE TRIGGER USER`),
    ),
    prisma.$executeRawUnsafe(`TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE`),
    ...APPEND_ONLY_TABLES.map((table) =>
      prisma.$executeRawUnsafe(`ALTER TABLE "${table}" ENABLE TRIGGER USER`),
    ),
  ]);
}

export async function disconnect(): Promise<void> {
  await prisma.$disconnect();
}
