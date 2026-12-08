import { describe, it, expect } from "vitest";
import { DegreeAudit } from "@/app/lib/DegreeAudit";

// PR5 acceptance criterion 3, "Failed classes are not counted":
// Given my audit includes a class with a failing grade (F, NC or NP),
// when I review it, then that class is not listed as completed and does
// not appear in my completed courses on the dashboard.

function parse(lines: string[]) {
  const audit = new DegreeAudit("Test Student", lines.join("\n"));
  const progress = audit.extractProgress();
  return { courses: audit.getParsedCourses(), progress };
}

describe("AC3: failed classes are not counted as completed", () => {
  it("AC3: an F is marked failed and is not in the completed courses", () => {
    const { courses, progress } = parse(["FA21 CS 150 3.0 F"]);

    expect(courses[0].status).toBe("failed");
    expect(progress.hasCompleted("CS 150")).toBe(false);
  });

  it("AC3: NC and NP are marked failed and are not completed", () => {
    const { courses, progress } = parse([
      "FA21 CS 150 3.0 NC",
      "SP22 CS 160 3.0 NP",
    ]);

    expect(courses.map((c) => c.status)).toEqual(["failed", "failed"]);
    expect(progress.getCompletedCourseCodes()).toEqual([]);
  });

  it("AC3: a normal passing grade is still completed", () => {
    const { courses, progress } = parse(["FA21 CS 150 3.0 B"]);

    expect(courses[0].status).toBe("completed");
    expect(progress.hasCompleted("CS 150")).toBe(true);
  });

  it("AC3: a retake (F, then B) counts as completed", () => {
    const { courses, progress } = parse([
      "FA21 CS 150 3.0 F",
      "SP22 CS 150 3.0 B",
    ]);

    expect(courses).toHaveLength(1);
    expect(courses[0].status).toBe("completed");
    expect(progress.hasCompleted("CS 150")).toBe(true);
  });

  it("AC3: CR (credit) is a pass and counts as completed", () => {
    const { progress } = parse(["FA21 CS 150 3.0 CR"]);

    expect(progress.hasCompleted("CS 150")).toBe(true);
  });
});