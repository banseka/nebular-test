import type { AdminDashboardData } from "@/lib/domain/dashboard";

type DashboardCountsProps = {
  counts: AdminDashboardData["counts"];
};

const cards = [
  { key: "totalPrograms" as const, label: "Total Programs" },
  { key: "publishedPrograms" as const, label: "Published Programs" },
  { key: "activeCohorts" as const, label: "Active Cohorts" },
  { key: "totalEnrollments" as const, label: "Total Enrollments" },
  { key: "totalStudents" as const, label: "Total Students" },
  { key: "totalCoaches" as const, label: "Total Coaches" },
];

export function DashboardCounts({ counts }: DashboardCountsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.key}
          className="rounded-lg border border-graphite/20 bg-surface p-4 text-center"
        >
          <p className="font-mono text-3xl font-bold text-ink">{counts[card.key]}</p>
          <p className="mt-1 text-sm text-graphite">{card.label}</p>
        </div>
      ))}
    </div>
  );
}
