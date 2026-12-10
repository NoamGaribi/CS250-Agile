"use server";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import * as auditRepo from "@/app/lib/repos/AuditRepository";
import { applyDecision } from "@/app/lib/reviewDecisions";

const repo = {
    getAuditForReviewDecision: auditRepo.getAuditForReview,
    confirmAudit: auditRepo.confirmAudit,
    rejectAudit: auditRepo.rejectAudit,
}

export async function decideAudit(auditID: number, decision: 'confirm' | 'reject') {
    const session = await auth();
    if (!session?.user?.id) redirect("/");

    await applyDecision(auditID, Number(session.user.id), decision, repo);
    redirect("/dashboard");
}