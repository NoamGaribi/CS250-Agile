import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import * as auditRepo from "@/app/lib/repos/AuditRepository";
import { loadReviewDecision } from "@/app/lib/reviewDecisions";
import { decideAudit } from "../actions";

const repo = {
  getAuditForReviewDecision: auditRepo.getAuditForReview,
  confirmAudit: auditRepo.confirmAudit,
  rejectAudit: auditRepo.rejectAudit,
};

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ auditId: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const { auditId } = await params;
  const id = Number(auditId);

  // Another student's audit comes back null, so send them to the dashboard
  const audit = await loadReviewDecision(id, Number(session.user.id), repo);
  if (!audit) redirect("/dashboard");

  return (
    <>
      <Link href="/dashboard" className="text-sm font-medium text-red-600 hover:text-red-700">
        &larr; Back to Dashboard
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-zinc-900">Review your audit</h1>
      <p className="mt-2 text-sm text-zinc-500">
        Check what we read from your audit, then confirm or reject it.
      </p>

      <table className="mt-6 w-full text-left text-sm">
        <thead>
          <tr><th>Course</th><th>Term</th><th>Grade</th><th>Status</th></tr>
        </thead>
        <tbody>
          {audit.courses.map((c: any) => (
            <tr key={`${c.courseCode}-${c.termLabel}`}>
              <td>{c.courseCode}</td><td>{c.termLabel}</td><td>{c.grade}</td><td>{c.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="mt-8 text-xl font-semibold text-zinc-900">Requirements</h2>
      <ul className="mt-2 text-sm text-zinc-700">
        {audit.requirements.map((r: any) => (
          <li key={r.name}>{r.name}: {r.status}</li>
        ))}
      </ul>

      <form className="mt-8 flex gap-3">
        <button
          formAction={decideAudit.bind(null, id, "confirm")}
          className="rounded-lg bg-red-600 px-5 py-2 font-medium text-white hover:bg-red-700"
        >
          Confirm
        </button>
        <button
          formAction={decideAudit.bind(null, id, "reject")}
          className="rounded-lg border border-red-600 px-5 py-2 font-medium text-red-600"
        >
          Reject
        </button>
      </form>
    </>
  );
}