import { DegreeProgress } from "@/app/lib/DegreeProgress";

export function buildProgressSummary(progress: DegreeProgress | null) {
  if (!progress) return null;
  return {
    completedCount: progress.getCompletedCourseCodes().length,
    remaining: progress.getRemainingRequirements(),
  };
}