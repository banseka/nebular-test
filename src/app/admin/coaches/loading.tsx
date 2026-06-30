import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export default function CoachesLoading() {
  return (
    <div className="page-shell">
      <h1 className="page-title mb-6">Coaches</h1>
      <LoadingSkeleton variant="list" count={3} />
    </div>
  );
}
