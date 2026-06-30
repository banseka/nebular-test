import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export default function CoachProgramsLoading() {
  return (
    <div className="page-shell">
      <h1 className="page-title mb-6">My Programs</h1>
      <LoadingSkeleton variant="list" count={3} />
    </div>
  );
}
