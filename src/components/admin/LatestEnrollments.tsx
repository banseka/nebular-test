import { Panel } from "@/components/ui/design-system";
import type { AdminDashboardData } from "@/lib/domain/dashboard";

type LatestEnrollmentsProps = {
  enrollments: AdminDashboardData["latestEnrollments"];
};

export function LatestEnrollments({ enrollments }: LatestEnrollmentsProps) {
  if (enrollments.length === 0) {
    return (
      <Panel>
        <h2 className="section-title mb-2">Latest Enrollments</h2>
        <p className="text-sm text-slate">No recent enrollments</p>
      </Panel>
    );
  }

  return (
    <Panel>
      <h2 className="section-title mb-2">Latest Enrollments</h2>
      <ul className="divide-y divide-slate/15">
        {enrollments.map((enrollment) => (
          <li key={enrollment.id} className="py-2">
            <p className="font-semibold text-ink">{enrollment.student.name}</p>
            <p className="text-sm text-slate">
              {enrollment.cohort.program.title} /{" "}
              {enrollment.cohort.startDate.toLocaleDateString()} to{" "}
              {enrollment.cohort.endDate.toLocaleDateString()}
            </p>
            <p className="font-mono text-sm text-slate">
              {enrollment.enrolledAt.toLocaleDateString()}
            </p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
