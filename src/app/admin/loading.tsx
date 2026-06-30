import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export default function AdminLoading() {
  return (
    <div className="page-shell">
      <h1 className="page-title mb-6">Dashboard</h1>
      <LoadingSkeleton variant="card" count={3} />
    </div>
  );
}
