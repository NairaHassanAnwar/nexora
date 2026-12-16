import { describe, expect, it } from "vitest";
import {
  APPLICATION_STATUSES,
  COMPANY_MEMBER_ROLES,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  USER_ROLES,
  WORK_MODES,
} from "@nexora/contracts";
import {
  ApplicationStatus,
  CompanyMemberRole,
  EmploymentType,
  ExperienceLevel,
  UserRole,
  WorkMode,
} from "../../src/generated/prisma/client.js";

// The contracts package and the Prisma enums must never drift apart.
// If this fails, the schema and contracts disagree on a canonical value.
function sorted(values: readonly string[]): string[] {
  return [...values].sort();
}

describe("contracts and database enums stay in sync", () => {
  it("application statuses", () => {
    expect(sorted(Object.values(ApplicationStatus))).toEqual(sorted(APPLICATION_STATUSES));
  });

  it("user roles", () => {
    expect(sorted(Object.values(UserRole))).toEqual(sorted(USER_ROLES));
  });

  it("company member roles", () => {
    expect(sorted(Object.values(CompanyMemberRole))).toEqual(sorted(COMPANY_MEMBER_ROLES));
  });

  it("employment types", () => {
    expect(sorted(Object.values(EmploymentType))).toEqual(sorted(EMPLOYMENT_TYPES));
  });

  it("work modes", () => {
    expect(sorted(Object.values(WorkMode))).toEqual(sorted(WORK_MODES));
  });

  it("experience levels", () => {
    expect(sorted(Object.values(ExperienceLevel))).toEqual(sorted(EXPERIENCE_LEVELS));
  });
});
