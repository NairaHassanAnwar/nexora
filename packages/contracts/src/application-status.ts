import { APPLICATION_STATUSES, type ApplicationStatus } from "./enums.js";

/**
 * "candidate": neutral wording for job seekers (ADR-18).
 * "staff": exact wording for employers, admins, and internal screens.
 */
export type StatusAudience = "candidate" | "staff";

export const APPLICATION_STATUS_LABELS: Record<
  ApplicationStatus,
  Record<StatusAudience, string>
> = {
  SUBMITTED: { candidate: "Application sent", staff: "Submitted" },
  UNDER_REVIEW: { candidate: "Under review", staff: "Under review" },
  SHORTLISTED: { candidate: "Shortlisted", staff: "Shortlisted" },
  INTERVIEW: { candidate: "Interview stage", staff: "Interview" },
  OFFERED: { candidate: "Offer made", staff: "Offered" },
  HIRED: { candidate: "Hired", staff: "Hired" },
  REJECTED: { candidate: "Not moving forward", staff: "Rejected" },
  WITHDRAWN: { candidate: "Withdrawn", staff: "Withdrawn" },
};

export function getApplicationStatusLabel(
  status: ApplicationStatus,
  audience: StatusAudience,
): string {
  return APPLICATION_STATUS_LABELS[status][audience];
}

export function isApplicationStatus(value: unknown): value is ApplicationStatus {
  return typeof value === "string" && (APPLICATION_STATUSES as readonly string[]).includes(value);
}
