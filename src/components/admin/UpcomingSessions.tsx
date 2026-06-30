import { Panel } from "@/components/ui/design-system";
import type { AdminDashboardData } from "@/lib/domain/dashboard";

type UpcomingSessionsProps = {
  sessions: AdminDashboardData["upcomingSessions"];
};

export function UpcomingSessions({ sessions }: UpcomingSessionsProps) {
  if (sessions.length === 0) {
    return (
      <Panel>
        <h2 className="section-title mb-2">Upcoming Sessions</h2>
        <p className="text-sm text-graphite">No upcoming sessions</p>
      </Panel>
    );
  }

  return (
    <Panel>
      <h2 className="section-title mb-2">Upcoming Sessions</h2>
      <ul className="divide-y divide-graphite/15">
        {sessions.map((session) => (
          <li key={session.id} className="py-2">
            <p className="font-semibold text-ink">{session.title}</p>
            <p className="text-sm text-graphite">
              {session.cohort.program.title} /{" "}
              {session.cohort.startDate.toLocaleDateString()} to{" "}
              {session.cohort.endDate.toLocaleDateString()}
            </p>
            <p className="font-mono text-sm text-graphite">
              {session.dateTime.toLocaleDateString()}
            </p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
