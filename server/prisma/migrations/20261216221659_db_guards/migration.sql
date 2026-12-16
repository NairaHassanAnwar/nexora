-- Guards migration: objects Prisma's schema language cannot express.
-- Created after the init migration. Never edit this file after it has been applied anywhere.

-- Extensions and search indexes
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX "Job_title_trgm_idx" ON "Job" USING GIN ("title" gin_trgm_ops);
CREATE INDEX "Job_description_trgm_idx" ON "Job" USING GIN ("description" gin_trgm_ops);

-- At most one default resume per candidate (only active resumes count)
CREATE UNIQUE INDEX "Resume_one_default_per_candidate"
  ON "Resume" ("candidateProfileId")
  WHERE "isDefault" = true AND "archivedAt" IS NULL;

-- Value rules
ALTER TABLE "User" ADD CONSTRAINT "User_email_normalized"
  CHECK ("email" = lower("email"));

ALTER TABLE "CompanyInvitation" ADD CONSTRAINT "CompanyInvitation_email_normalized"
  CHECK ("email" = lower("email"));

ALTER TABLE "Job" ADD CONSTRAINT "Job_version_positive"
  CHECK ("version" >= 1);

ALTER TABLE "Job" ADD CONSTRAINT "Job_salary_range_valid"
  CHECK ("salaryMin" IS NULL OR "salaryMax" IS NULL OR "salaryMin" <= "salaryMax");

ALTER TABLE "Job" ADD CONSTRAINT "Job_published_requires_timestamp"
  CHECK ("status" <> 'PUBLISHED' OR "publishedAt" IS NOT NULL);

ALTER TABLE "CandidateProfile" ADD CONSTRAINT "CandidateProfile_salary_range_valid"
  CHECK ("desiredSalaryMin" IS NULL OR "desiredSalaryMax" IS NULL OR "desiredSalaryMin" <= "desiredSalaryMax");

ALTER TABLE "Resume" ADD CONSTRAINT "Resume_size_within_limit"
  CHECK ("sizeBytes" > 0 AND "sizeBytes" <= 5242880);

ALTER TABLE "JobApplication" ADD CONSTRAINT "JobApplication_jobVersion_positive"
  CHECK ("jobVersion" >= 1);

ALTER TABLE "JobApplication" ADD CONSTRAINT "JobApplication_withdrawn_consistent"
  CHECK (("status" = 'WITHDRAWN') = ("withdrawnAt" IS NOT NULL));

ALTER TABLE "ResumeAnalysis" ADD CONSTRAINT "ResumeAnalysis_coverage_range"
  CHECK ("coveragePercent" BETWEEN 0 AND 100);

ALTER TABLE "Report" ADD CONSTRAINT "Report_exactly_one_target"
  CHECK (num_nonnulls("jobId", "companyId") = 1);

-- Append-only tables: block UPDATE, DELETE, and TRUNCATE
CREATE OR REPLACE FUNCTION nexora_forbid_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Table "%" is append-only: % is not allowed', TG_TABLE_NAME, TG_OP
    USING ERRCODE = 'insufficient_privilege';
END;
$$;

CREATE TRIGGER "ApplicationStatusHistory_append_only"
  BEFORE UPDATE OR DELETE ON "ApplicationStatusHistory"
  FOR EACH ROW EXECUTE FUNCTION nexora_forbid_mutation();
CREATE TRIGGER "ApplicationStatusHistory_no_truncate"
  BEFORE TRUNCATE ON "ApplicationStatusHistory"
  FOR EACH STATEMENT EXECUTE FUNCTION nexora_forbid_mutation();

CREATE TRIGGER "ApplicationNote_append_only"
  BEFORE UPDATE OR DELETE ON "ApplicationNote"
  FOR EACH ROW EXECUTE FUNCTION nexora_forbid_mutation();
CREATE TRIGGER "ApplicationNote_no_truncate"
  BEFORE TRUNCATE ON "ApplicationNote"
  FOR EACH STATEMENT EXECUTE FUNCTION nexora_forbid_mutation();

CREATE TRIGGER "AuditLog_append_only"
  BEFORE UPDATE OR DELETE ON "AuditLog"
  FOR EACH ROW EXECUTE FUNCTION nexora_forbid_mutation();
CREATE TRIGGER "AuditLog_no_truncate"
  BEFORE TRUNCATE ON "AuditLog"
  FOR EACH STATEMENT EXECUTE FUNCTION nexora_forbid_mutation();
