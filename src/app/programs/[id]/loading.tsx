import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

export default function ProgramDetailLoading() {
  return (
    <div className="page-shell">
      <LoadingSkeleton variant="card" count={1} />
    </div>
  );
}
