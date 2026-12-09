import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/app/lib/db", () => ({ default: { query: vi.fn() } }));

import pool from "@/app/lib/db";
import {
  getDegreeProgress,
  hasConfirmedAudit,
} from "@/app/lib/repos/DegreeProgressRepository";
import { buildProgressSummary } from "@/app/lib/progressSummary";
import { DegreeProgress } from "@/app/lib/DegreeProgress";

const query = pool.query as unknown as ReturnType<typeof vi.fn>;
beforeEach(() => query.mockReset());

describe("AC2: dashboard uses only confirmed audits", () => {
  it("AC2: completed courses come only from the confirmed audit (rejected/pending never used)", async () => {
    query.mockResolvedValue([[], []]);
    await getDegreeProgress(1);
    const completedCoursesSql = String(query.mock.calls[0][0]);
    expect(completedCoursesSql).toContain("'confirmed'");
  });

  it("AC2: a student with no confirmed audit gets the empty state", async () => {
    query.mockResolvedValue([[], []]);
    expect(await hasConfirmedAudit(1)).toBe(false);
  });

  it("AC2: dashboard shows completed courses and remaining requirements", () => {
    const progress = new DegreeProgress(["CS 250", "MATH 245"], ["Upper Division"]);
    expect(buildProgressSummary(progress)).toEqual({
      completedCount: 2,
      remaining: ["Upper Division"],
    });
    expect(buildProgressSummary(null)).toBeNull();
  });
});

describe("AC4: only the logged-in student sees their own progress", () => {
  it("AC4: both progress queries are scoped to the requesting user's id", async () => {
    query.mockResolvedValue([[], []]);
    await getDegreeProgress(7);
    expect(query.mock.calls[0][1]).toEqual([7, 7]);
    expect(query.mock.calls[1][1]).toEqual([7, 7]);
  });
});