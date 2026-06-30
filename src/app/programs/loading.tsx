import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export default function ProgramsLoading() {
  return (
    <div className="page-shell">
      <h1 className="page-title mb-6">Programs</h1>
      <LoadingSkeleton variant="list" count={5} />
    </div>
  );
}
