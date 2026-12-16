import type { PrismaClient } from "../generated/prisma/client.js";

export const JOB_CATEGORY_SEED = [
  { name: "Engineering & IT", slug: "engineering-it" },
  { name: "Design", slug: "design" },
  { name: "Marketing", slug: "marketing" },
  { name: "Sales", slug: "sales" },
  { name: "Customer Support", slug: "customer-support" },
  { name: "Finance & Accounting", slug: "finance-accounting" },
  { name: "Human Resources", slug: "human-resources" },
  { name: "Operations", slug: "operations" },
  { name: "Healthcare", slug: "healthcare" },
  { name: "Education", slug: "education" },
  { name: "Other", slug: "other" },
] as const;

export const SKILL_SEED = [
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Express",
  "PostgreSQL",
  "SQL",
  "Prisma",
  "Git",
  "Docker",
  "AWS",
  "Python",
  "Tailwind CSS",
  "Figma",
  "Testing",
  "Excel",
  "Project Management",
  "Communication",
  "Accessibility",
] as const;

/** Lowercase, trimmed, single spaces. Used as the unique key for skills. */
export function normalizeSkillName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Idempotent. Re-running updates names but never re-activates a deactivated category.
 */
export async function seedReferenceData(
  prisma: PrismaClient,
): Promise<{ categories: number; skills: number }> {
  for (const category of JOB_CATEGORY_SEED) {
    await prisma.jobCategory.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: { name: category.name, slug: category.slug },
    });
  }

  for (const name of SKILL_SEED) {
    const normalizedName = normalizeSkillName(name);
    await prisma.skill.upsert({
      where: { normalizedName },
      update: { name },
      create: { name, normalizedName },
    });
  }

  return {
    categories: await prisma.jobCategory.count(),
    skills: await prisma.skill.count(),
  };
}
