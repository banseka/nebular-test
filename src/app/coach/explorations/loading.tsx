import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export default function CoachExplorationsLoading() {
  return (
    <div className="page-shell">
      <h1 className="page-title mb-6">Explorations</h1>
      <LoadingSkeleton variant="list" count={3} />
    </div>
  );
}
