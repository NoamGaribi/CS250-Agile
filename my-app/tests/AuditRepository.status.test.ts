import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";

// A fake database connection, so these tests never touch MySQL.
vi.mock("@/app/lib/db", () => ({
  default: { query: vi.fn(), getConnection: vi.fn() },
}));

import pool from "@/app/lib/db";
import { confirmAudit, rejectAudit } from "@/app/lib/repos/AuditRepository";

const query = pool.query as unknown as Mock;

// What MySQL returns from an UPDATE: how many rows changed.
const changed = (rows: number) => [{ affectedRows: rows }, undefined];

beforeEach(() => {
  query.mockReset();
});

// PR5 acceptance criterion 2, "Confirm or reject": when I click Confirm, the
// audit's status changes to confirmed. When I click Reject instead, the
// status changes to rejected.
describe("AC2: confirm or reject an audit", () => {
  it("AC2: confirmAudit sets the status to confirmed and records confirmed_at", async () => {
    query.mockResolvedValueOnce(changed(1));

    const ok = await confirmAudit(7, 1);

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/status\s*=\s*'confirmed'/i);
    expect(sql).toMatch(/confirmed_at\s*=\s*NOW\(\)/i);
    expect(params).toEqual([7, 1]);
    expect(ok).toBe(true);
  });

  it("AC2: rejectAudit sets the status to rejected", async () => {
    query.mockResolvedValueOnce(changed(1));

    const ok = await rejectAudit(7, 1);

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/status\s*=\s*'rejected'/i);
    expect(params).toEqual([7, 1]);
    expect(ok).toBe(true);
  });
});

// PR5 acceptance criterion 4, "Only I can see my audit": one student must not
// be able to confirm or reject another student's audit.
describe("AC4: only the owner can confirm or reject", () => {
  it("AC4: another student's audit is not changed and the call returns false", async () => {
    query.mockResolvedValueOnce(changed(0)); // no row matched this id AND user

    expect(await confirmAudit(7, 2)).toBe(false);

    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/user_id\s*=\s*\?/i);
    expect(params).toEqual([7, 2]);
  });

  it("AC4: only a pending audit can be confirmed or rejected", async () => {
    query.mockResolvedValue(changed(1));

    await confirmAudit(7, 1);
    await rejectAudit(7, 1);

    for (const call of query.mock.calls) {
      expect(call[0]).toMatch(/status\s*=\s*'pending_review'/i);
    }
  });
});