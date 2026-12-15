// Canonical values. These are stored in the database, returned by the API,
// and used in audit logs. Never change these strings without a migration plan.

export const USER_ROLES = ["CANDIDATE", "EMPLOYER", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const COMPANY_MEMBER_ROLES = ["OWNER", "RECRUITER"] as const;
export type CompanyMemberRole = (typeof COMPANY_MEMBER_ROLES)[number];

export const EMPLOYMENT_TYPES = ["FULL_TIME", "PART_TIME", "INTERNSHIP", "CONTRACT"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const WORK_MODES = ["ON_SITE", "REMOTE", "HYBRID"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const EXPERIENCE_LEVELS = ["ENTRY_LEVEL", "JUNIOR", "MID_LEVEL", "SENIOR"] as const;
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const APPLICATION_STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW",
  "OFFERED",
  "HIRED",
  "REJECTED",
  "WITHDRAWN",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
