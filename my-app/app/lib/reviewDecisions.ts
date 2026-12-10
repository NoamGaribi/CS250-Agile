import type * as auditRepo from "@/app/lib/repos/AuditRepository";

export type ReviewAudit = NonNullable<
  Awaited<ReturnType<typeof auditRepo.getAuditForReview>>
>;

type Repo = {
    getAuditForReviewDecision: (auditID: number, userID: number ) => Promise<ReviewAudit | null>;
    confirmAudit: (auditID: number, userID: number) => Promise<boolean>;
    rejectAudit: (auditID: number, userID: number) => Promise<boolean>;
}

export async function loadReviewDecision(auditID: number, userID: number, repo: Repo) {
    return (await repo.getAuditForReviewDecision(auditID, userID)) ?? null;
}

export async function applyDecision(auditID: number, userID: number, decision: 'confirm' | 'reject', repo: Repo) {
    return decision === "confirm" ? await repo.confirmAudit(auditID, userID) : await repo.rejectAudit(auditID, userID);
}

