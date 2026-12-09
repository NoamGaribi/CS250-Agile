import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";

// A fake database connection, so these tests never touch MySQL.
vi.mock("@/app/lib/db", () => ({
  default: { query: vi.fn(), getConnection: vi.fn() },
}));

import pool from "@/app/lib/db";
import { getAuditForReview } from "@/app/lib/repos/AuditRepository";

const query = pool.query as unknown as Mock;

// getAuditForReview runs three queries in this order:
//   1) the audit (must match BOTH the audit id and the user id)
//   2) its courses
//   3) its requirement results
const auditRow = { id: 7, status: "pending_review", audit_date: null };

beforeEach(() => {
  query.mockReset();
});

// PR5 acceptance criterion 1, "Review after upload": the review page lists
// every course read from the audit with its course code, term, grade and
// status, plus each requirement and its status.
describe("AC1: the review page gets every course and requirement", () => {
  it("AC1: returns each course (code, term, grade, status) and each requirement (name, status)", async () => {
    query
      .mockResolvedValueOnce([[auditRow], []])
      .mockResolvedValueOnce([
        [
          { course_code: "CS 150", term_label: "FA21", grade: "B", status: "completed" },
          { course_code: "CS 210", term_label: "FA26", grade: null, status: "in_progress" },
        ],
        [],
      ])
      .mockResolvedValueOnce([
        [{ audit_requirement_name: "Required CS Courses", status: "satisfied" }],
        [],
      ]);

    const audit = await getAuditForReview(7, 1);

    expect(audit?.courses).toEqual([
      { courseCode: "CS 150", termLabel: "FA21", grade: "B", status: "completed" },
      { courseCode: "CS 210", termLabel: "FA26", grade: null, status: "in_progress" },
    ]);
    expect(audit?.requirements).toEqual([
      { name: "Required CS Courses", status: "satisfied" },
    ]);
  });
});

// PR5 acceptance criterion 4, "Only I can see my audit": when I try to open
// another student's audit, I am blocked from seeing it.
describe("AC4: only the owner can read an audit", () => {
  it("AC4: another student's audit comes back as null and nothing else is read", async () => {
    query.mockResolvedValueOnce([[], []]); // no audit with this id AND this user

    const audit = await getAuditForReview(7, 2);

    expect(audit).toBeNull();
    expect(query).toHaveBeenCalledTimes(1);
  });

  it("AC4: the audit lookup is filtered by both the audit id and the user id", async () => {
    query
      .mockResolvedValueOnce([[auditRow], []])
      .mockResolvedValueOnce([[], []])
      .mockResolvedValueOnce([[], []]);

    await getAuditForReview(7, 1);

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/user_id\s*=\s*\?/i);
    expect(params).toEqual([7, 1]);
  });
});

