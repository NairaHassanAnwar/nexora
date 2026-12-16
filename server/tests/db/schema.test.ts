import { describe, expect, it } from "vitest";
import { prisma } from "./helpers.js";
import {
  applicationInput,
  createApplicationContext,
  createCandidate,
  createCompany,
  createJob,
  createResume,
  createUser,
  recordStatus,
} from "./factories.js";

describe("job applications", () => {
  it("prevents a second application from the same candidate to the same job", async () => {
    const ctx = await createApplicationContext();
    const input = applicationInput(ctx);
    await prisma.jobApplication.create({ data: input });

    await expect(prisma.jobApplication.create({ data: input })).rejects.toMatchObject({
      code: "P2002",
    });
  });

  it("allows the same candidate to apply to a different job", async () => {
    const ctx = await createApplicationContext();
    await prisma.jobApplication.create({ data: applicationInput(ctx) });
    const second = await createJob(ctx.company.id, ctx.owner.id, ctx.category.id, {
      title: "Backend Developer",
    });

    await expect(
      prisma.jobApplication.create({ data: { ...applicationInput(ctx), jobId: second.id } }),
    ).resolves.toBeDefined();
  });

  it("rejects an application whose company does not match the job's company", async () => {
    const ctx = await createApplicationContext();
    const other = await createCompany("Other Co");

    await expect(
      prisma.jobApplication.create({
        data: { ...applicationInput(ctx), companyId: other.company.id },
      }),
    ).rejects.toMatchObject({ code: "P2003" });
  });

  it("rejects an application that uses another candidate's resume", async () => {
    const ctx = await createApplicationContext();
    const intruder = await createCandidate();
    const foreignResume = await createResume(intruder.profile.id);

    await expect(
      prisma.jobApplication.create({
        data: { ...applicationInput(ctx), resumeId: foreignResume.id },
      }),
    ).rejects.toMatchObject({ code: "P2003" });
  });

  it("rejects a withdrawn status without a withdrawal timestamp", async () => {
    const ctx = await createApplicationContext();

    await expect(
      prisma.jobApplication.create({
        data: { ...applicationInput(ctx), status: "WITHDRAWN" },
      }),
    ).rejects.toThrow(/check constraint/i);
  });

  it("restricts deleting a job that has applications", async () => {
    const ctx = await createApplicationContext();
    await prisma.jobApplication.create({ data: applicationInput(ctx) });

    await expect(prisma.job.delete({ where: { id: ctx.job.id } })).rejects.toMatchObject({
      code: "P2003",
    });
  });
});

describe("internal notes", () => {
  it("rejects a note filed under another company's application", async () => {
    const ctx = await createApplicationContext();
    const application = await prisma.jobApplication.create({ data: applicationInput(ctx) });
    const other = await createCompany("Other Co");

    await expect(
      prisma.applicationNote.create({
        data: {
          applicationId: application.id,
          companyId: other.company.id,
          authorUserId: ctx.owner.id,
          body: "Strong portfolio.",
        },
      }),
    ).rejects.toMatchObject({ code: "P2003" });
  });

  it("accepts a note filed under the application's own company", async () => {
    const ctx = await createApplicationContext();
    const application = await prisma.jobApplication.create({ data: applicationInput(ctx) });

    await expect(
      prisma.applicationNote.create({
        data: {
          applicationId: application.id,
          companyId: ctx.company.id,
          authorUserId: ctx.owner.id,
          body: "Strong portfolio.",
        },
      }),
    ).resolves.toBeDefined();
  });
});

describe("companies and members", () => {
  it("prevents the same user from being added to a company twice", async () => {
    const { company, owner } = await createCompany();

    await expect(
      prisma.companyMember.create({
        data: { companyId: company.id, userId: owner.id, role: "RECRUITER" },
      }),
    ).rejects.toMatchObject({ code: "P2002" });
  });
});

describe("resumes", () => {
  it("allows only one default resume per candidate", async () => {
    const { profile } = await createCandidate();
    await createResume(profile.id, { isDefault: true, version: 1 });

    await expect(createResume(profile.id, { isDefault: true, version: 2 })).rejects.toMatchObject({
      code: "P2002",
    });
  });

  it("allows a new default once the previous default is archived", async () => {
    const { profile } = await createCandidate();
    const first = await createResume(profile.id, { isDefault: true, version: 1 });
    await prisma.resume.update({ where: { id: first.id }, data: { archivedAt: new Date() } });

    await expect(createResume(profile.id, { isDefault: true, version: 2 })).resolves.toBeDefined();
  });

  it("rejects the same file uploaded twice by one candidate", async () => {
    const ctx = await createApplicationContext();

    await expect(
      createResume(ctx.candidate.profile.id, { sha256: ctx.resume.sha256, version: 2 }),
    ).rejects.toMatchObject({ code: "P2002" });
  });

  it("rejects a file size above 5 MB", async () => {
    const { profile } = await createCandidate();

    await expect(createResume(profile.id, { sizeBytes: 5_242_881 })).rejects.toThrow(
      /check constraint/i,
    );
  });
});

describe("jobs and reports", () => {
  it("rejects a salary range where the minimum exceeds the maximum", async () => {
    const ctx = await createApplicationContext();

    await expect(
      createJob(ctx.company.id, ctx.owner.id, ctx.category.id, {
        salaryMin: 2000,
        salaryMax: 1000,
      }),
    ).rejects.toThrow(/check constraint/i);
  });

  it("rejects a published job without a publication timestamp", async () => {
    const ctx = await createApplicationContext();

    await expect(
      createJob(ctx.company.id, ctx.owner.id, ctx.category.id, { publishedAt: null }),
    ).rejects.toThrow(/check constraint/i);
  });

  it("requires a report to target exactly one job or company", async () => {
    const ctx = await createApplicationContext();

    await expect(
      prisma.report.create({
        data: {
          reporterUserId: ctx.candidate.user.id,
          reason: "SPAM",
          jobId: ctx.job.id,
          companyId: ctx.company.id,
        },
      }),
    ).rejects.toThrow(/check constraint/i);

    await expect(
      prisma.report.create({
        data: { reporterUserId: ctx.candidate.user.id, reason: "SPAM" },
      }),
    ).rejects.toThrow(/check constraint/i);
  });
});

describe("append-only records", () => {
  it("blocks updating a status history entry", async () => {
    const ctx = await createApplicationContext();
    const application = await prisma.jobApplication.create({ data: applicationInput(ctx) });
    const entry = await recordStatus(application.id, ctx.owner.id);

    await expect(
      prisma.applicationStatusHistory.update({
        where: { id: entry.id },
        data: { candidateNote: "changed" },
      }),
    ).rejects.toThrow(/append-only/);
  });

  it("blocks deleting a status history entry", async () => {
    const ctx = await createApplicationContext();
    const application = await prisma.jobApplication.create({ data: applicationInput(ctx) });
    const entry = await recordStatus(application.id, ctx.owner.id);

    await expect(
      prisma.applicationStatusHistory.delete({ where: { id: entry.id } }),
    ).rejects.toThrow(/append-only/);
  });

  it("blocks updating an audit log entry", async () => {
    const entry = await prisma.auditLog.create({
      data: {
        action: "TEST_ACTION",
        entityType: "Job",
        entityId: "00000000-0000-0000-0000-000000000000",
      },
    });

    await expect(
      prisma.auditLog.update({ where: { id: entry.id }, data: { reason: "changed" } }),
    ).rejects.toThrow(/append-only/);
  });

  it("blocks updating an internal note", async () => {
    const ctx = await createApplicationContext();
    const application = await prisma.jobApplication.create({ data: applicationInput(ctx) });
    const note = await prisma.applicationNote.create({
      data: {
        applicationId: application.id,
        companyId: ctx.company.id,
        authorUserId: ctx.owner.id,
        body: "First impression.",
      },
    });

    await expect(
      prisma.applicationNote.update({ where: { id: note.id }, data: { body: "Edited." } }),
    ).rejects.toThrow(/append-only/);
  });
});

describe("identity and analysis", () => {
  it("rejects an email address that is not lowercase", async () => {
    await expect(
      prisma.user.create({
        data: { email: "Mixed.Case@Example.com", role: "CANDIDATE", status: "ACTIVE" },
      }),
    ).rejects.toThrow(/check constraint/i);
  });

  it("keeps coverage between 0 and 100 percent", async () => {
    const ctx = await createApplicationContext();

    await expect(
      prisma.resumeAnalysis.create({
        data: {
          candidateProfileId: ctx.candidate.profile.id,
          resumeId: ctx.resume.id,
          jobId: ctx.job.id,
          jobVersion: 1,
          coveragePercent: 101,
          result: {},
          promptVersion: "v1",
        },
      }),
    ).rejects.toThrow(/check constraint/i);
  });

  it("does not let a user be created without a valid role", async () => {
    await expect(
      prisma.user.create({
        data: { email: `valid-${Date.now()}@example.com`, role: "SUPERUSER" as never },
      }),
    ).rejects.toThrow();
  });
});

describe("factory sanity", () => {
  it("creates users with unique addresses", async () => {
    const first = await createUser();
    const second = await createUser();
    expect(first.email).not.toBe(second.email);
  });
});
