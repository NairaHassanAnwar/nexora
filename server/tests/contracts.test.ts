import { describe, expect, it } from "vitest";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  getApplicationStatusLabel,
} from "@nexora/contracts";

describe("application status labels (ADR-18)", () => {
  it("defines both audience labels for every canonical status", () => {
    expect(Object.keys(APPLICATION_STATUS_LABELS)).toHaveLength(APPLICATION_STATUSES.length);
    for (const status of APPLICATION_STATUSES) {
      expect(getApplicationStatusLabel(status, "candidate")).toBeTruthy();
      expect(getApplicationStatusLabel(status, "staff")).toBeTruthy();
    }
  });

  it("keeps the exact status names for staff and neutral wording for candidates", () => {
    expect(getApplicationStatusLabel("REJECTED", "staff")).toBe("Rejected");
    expect(getApplicationStatusLabel("REJECTED", "candidate")).toBe("Not moving forward");
  });

  it("never shows canonical values or underscores to candidates", () => {
    for (const status of APPLICATION_STATUSES) {
      const label = getApplicationStatusLabel(status, "candidate");
      expect(label).not.toBe(status);
      expect(label).not.toMatch(/_/);
    }
  });
});
