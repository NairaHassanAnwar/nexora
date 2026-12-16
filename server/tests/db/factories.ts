import { randomBytes, randomUUID } from "node:crypto";
import type { Prisma } from "../../src/generated/prisma/client.js";
import { prisma } from "./helpers.js";

type Role = "CANDIDATE" | "EMPLOYER" | "ADMIN";

export function createUser(role: Role = "CANDIDATE") {
  return prisma.user.create({
    data: { email: `user-${randomUUID()}@example.com`, role, status: "ACTIVE" },
  });
}

export async function createCandidate() {
  const user = await createUser("CANDIDATE");
  const profile = await prisma.candidateProfile.create({ data: { userId: user.id } });
  return { user, profile };
}

export async function createCompany(name = "Acme Ltd") {
  const owner = await createUser("EMPLOYER");
  const company = await prisma.company.create({
    data: { name, slug: `company-${randomUUID()}`, status: "ACTIVE" },
  });
  await prisma.companyMember.create({
    data: { companyId: company.id, userId: owner.id, role: "OWNER" },
  });
  return { company, owner };
}

export function createCategory() {
  return prisma.jobCategory.create({
    data: { name: "Engineering", slug: `category-${randomUUID()}` },
  });
}

export function createJob(
  companyId: string,
  createdByUserId: string,
  categoryId: string,
  overrides: Partial<Prisma.JobUncheckedCreateInput> = {},
) {
  return prisma.job.create({
    data: {
      companyId,
      createdByUserId,
      categoryId,
      title: "Frontend Developer",
      description: "Build user interfaces.",
      location: "Muscat",
      employmentType: "FULL_TIME",
      workMode: "HYBRID",
      experienceLevel: "MID_LEVEL",
      status: "PUBLISHED",
      publishedAt: new Date(),
      ...overrides,
    },
  });
}

export function createResume(
  candidateProfileId: string,
  overrides: Partial<Prisma.ResumeUncheckedCreateInput> = {},
) {
  return prisma.resume.create({
    data: {
      candidateProfileId,
      version: 1,
      status: "READY",
      storageKey: `resumes/${randomUUID()}.pdf`,
      sha256: randomBytes(32).toString("hex"),
      sizeBytes: 123_456,
      displayName: "CV.pdf",
      ...overrides,
    },
  });
}

export async function createApplicationContext() {
  const { company, owner } = await createCompany();
  const category = await createCategory();
  const job = await createJob(company.id, owner.id, category.id);
  const candidate = await createCandidate();
  const resume = await createResume(candidate.profile.id);
  return { company, owner, category, job, candidate, resume };
}

export type ApplicationContext = Awaited<ReturnType<typeof createApplicationContext>>;

export function applicationInput(
  ctx: ApplicationContext,
): Prisma.JobApplicationUncheckedCreateInput {
  return {
    jobId: ctx.job.id,
    companyId: ctx.company.id,
    candidateProfileId: ctx.candidate.profile.id,
    resumeId: ctx.resume.id,
    jobVersion: 1,
  };
}

export function recordStatus(applicationId: string, changedByUserId: string) {
  return prisma.applicationStatusHistory.create({
    data: { applicationId, toStatus: "SUBMITTED", changedByUserId },
  });
}
