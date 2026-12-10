import { describe, it, expect, vi } from "vitest";
import { loadReviewDecision, applyDecision } from "../app/lib/reviewDecisions";

const audit = {
  courses: [{ courseCode: "CS 150", termLabel: "FA21", grade: "B", status: "completed" }],
  requirements: [{ name: "Lower Division", status: "NEED" }],
};

function fakeRepo(overrides = {}) {
  return {
    getAuditForReviewDecision: vi.fn().mockResolvedValue(audit),
    confirmAudit: vi.fn().mockResolvedValue(true),
    rejectAudit: vi.fn().mockResolvedValue(true),
    ...overrides,
  };
}

describe("review page data", () => {
  it("returns the courses and requirements for the student's own audit", async () => {
    const repo = fakeRepo();
    const result = await loadReviewDecision(5, 1, repo);
    expect(result).toEqual(audit);
    expect(repo.getAuditForReviewDecision).toHaveBeenCalledWith(5, 1);
  });

  it("returns null for another student's audit", async () => {
    const repo = fakeRepo({ getAuditForReviewDecision: vi.fn().mockResolvedValue(null) });
    expect(await loadReviewDecision(5, 2, repo)).toBeNull();
  });
});

describe("confirm and reject", () => {
  it("confirm calls confirmAudit and not rejectAudit", async () => {
    const repo = fakeRepo();
    const result = await applyDecision(5, 1, "confirm", repo);
    expect(result).toBe(true);
    expect(repo.confirmAudit).toHaveBeenCalledWith(5, 1);
    expect(repo.rejectAudit).not.toHaveBeenCalled();
  });

  it("reject calls rejectAudit and not confirmAudit", async () => {
    const repo = fakeRepo();
    const result = await applyDecision(5, 1, "reject", repo);
    expect(result).toBe(true);
    expect(repo.rejectAudit).toHaveBeenCalledWith(5, 1);
    expect(repo.confirmAudit).not.toHaveBeenCalled();
  });

  it("returns false when the audit is not the student's", async () => {
    const repo = fakeRepo({ confirmAudit: vi.fn().mockResolvedValue(false) });
    expect(await applyDecision(5, 2, "confirm", repo)).toBe(false);
  });
});