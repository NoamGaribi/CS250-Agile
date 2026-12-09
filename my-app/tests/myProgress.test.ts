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

describe("ACX: My Progress card only shows confirmed audits", () => {
  it("ACX: completed courses come only from the confirmed audit", async () => {
    query.mockResolvedValue([[], []]);
    await getDegreeProgress(1);
    const completedCoursesSql = String(query.mock.calls[0][0]);
    expect(completedCoursesSql).toContain("'confirmed'");
  });

  it("ACX: a student with no confirmed audit gets the empty state", async () => {
    query.mockResolvedValue([[], []]);
    expect(await hasConfirmedAudit(1)).toBe(false);
  });
});

describe("ACY: card shows completed courses and remaining requirements", () => {
  it("ACY: summary has the completed count and remaining requirement names", () => {
    const progress = new DegreeProgress(["CS 250", "MATH 245"], ["Upper Division"]);
    expect(buildProgressSummary(progress)).toEqual({
      completedCount: 2,
      remaining: ["Upper Division"],
    });
    expect(buildProgressSummary(null)).toBeNull();
  });
});