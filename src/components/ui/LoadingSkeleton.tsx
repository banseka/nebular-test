interface LoadingSkeletonProps {
  variant?: "card" | "list" | "form";
  count?: number;
}

function SkeletonLine({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded bg-graphite/20 ${className ?? ""}`} />
  );
}

function CardSkeleton() {
  return (
    <div className="space-y-4 rounded-lg border border-graphite/20 bg-surface p-6">
      <SkeletonLine className="h-6 w-2/3" />
      <SkeletonLine className="h-4 w-full" />
      <SkeletonLine className="h-4 w-4/5" />
      <div className="flex gap-2 pt-2">
        <SkeletonLine className="h-8 w-24" />
        <SkeletonLine className="h-8 w-24" />
      </div>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-lg border border-graphite/20 bg-surface p-4">
          <SkeletonLine className="h-10 w-10 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <SkeletonLine className="h-4 w-1/3" />
            <SkeletonLine className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FormSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <SkeletonLine className="h-4 w-24" />
          <SkeletonLine className="h-10 w-full" />
        </div>
      ))}
      <SkeletonLine className="h-10 w-32" />
    </div>
  );
}

export function LoadingSkeleton({ variant = "list", count = 3 }: LoadingSkeletonProps) {
  const Component = variant === "card" ? CardSkeleton : variant === "form" ? FormSkeleton : ListSkeleton;

  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <Component key={i} />
      ))}
    </div>
  );
}
