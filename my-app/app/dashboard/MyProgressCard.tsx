import Link from "next/link";

type Props = {
  summary: { completedCount: number; remaining: string[] } | null;
};

export default function MyProgressCard({ summary }: Props) {
  return (
    <div className="flex flex-col items-start rounded-2xl border border-red-100 bg-white p-6 text-left shadow-lg sm:col-span-3">
      <span className="text-lg font-semibold text-zinc-900">My Progress</span>
      {summary ? (
        <>
          <span className="mt-2 text-sm text-zinc-500">
            {summary.completedCount} courses completed &middot; {summary.remaining.length} requirements remaining
          </span>
          {summary.remaining.length > 0 && (
            <ul className="mt-3 list-disc pl-5 text-sm text-zinc-700">
              {summary.remaining.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          <span className="mt-2 text-sm text-zinc-500">
            No confirmed audit yet. Upload and confirm your audit to see your progress.
          </span>
          <Link href="/dashboard/upload" className="mt-4 text-sm font-medium text-red-600">
            Upload Degree Audit &rarr;
          </Link>
        </>
      )}
    </div>
  );
}