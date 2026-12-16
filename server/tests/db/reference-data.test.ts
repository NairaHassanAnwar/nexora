import { describe, expect, it } from "vitest";
import { prisma } from "./helpers.js";
import {
  JOB_CATEGORY_SEED,
  SKILL_SEED,
  normalizeSkillName,
  seedReferenceData,
} from "../../src/db/reference-data.js";

describe("reference data seed", () => {
  it("seeds every category and skill", async () => {
    const counts = await seedReferenceData(prisma);

    expect(counts.categories).toBe(JOB_CATEGORY_SEED.length);
    expect(counts.skills).toBe(SKILL_SEED.length);
  });

  it("is idempotent: running twice leaves the same counts and no duplicates", async () => {
    const first = await seedReferenceData(prisma);
    const second = await seedReferenceData(prisma);

    expect(second).toEqual(first);
  });

  it("does not re-activate a category that was deactivated", async () => {
    await seedReferenceData(prisma);
    await prisma.jobCategory.update({
      where: { slug: "other" },
      data: { isActive: false },
    });

    await seedReferenceData(prisma);

    const category = await prisma.jobCategory.findUniqueOrThrow({ where: { slug: "other" } });
    expect(category.isActive).toBe(false);
  });

  it("normalizes skill names for uniqueness", () => {
    expect(normalizeSkillName("  Node.js   Backend ")).toBe("node.js backend");
  });
});
