import { normalizeScheduleRail, type ScheduleRailData } from "@/lib/domain/schedule-rail";
import { cn } from "@/lib/utils";

export function SessionRail({ schedule }: { schedule: ScheduleRailData }) {
  const rail = normalizeScheduleRail(schedule);

  if (rail.items.length === 0) {
    return (
      <div className="rounded-md border border-graphite/20 bg-graphite/5 p-4 text-sm text-graphite">
        No sessions have been scheduled yet.
      </div>
    );
  }

  return (
    <div className="mt-4" data-session-rail>
      <div className="hidden min-h-32 sm:block">
        <div className="relative mx-20 pt-10">
          {/* connector line */}
          <div className="absolute left-0 right-0 top-14 h-px bg-graphite/25" />
          {rail.items.map((session) => (
            <div
              key={session.id}
              className="absolute top-5 w-36 -translate-x-1/2 text-center"
              style={{ left: `${session.position}%` }}
            >
              <span className={nodeClass(session.state)}>{session.order}</span>
              <p className="mt-3 truncate text-sm font-semibold text-ink">{session.title}</p>
              <p className="mt-1 font-mono text-xs text-graphite">{formatDate(session.dateTime)}</p>
            </div>
          ))}
        </div>
      </div>

      <ol className="space-y-3 sm:hidden">
        {rail.items.map((session) => (
          <li key={session.id} className="flex gap-3 rounded-md border border-graphite/20 bg-surface p-3">
            <span className={nodeClass(session.state)}>{session.order}</span>
            <div>
              <p className="text-sm font-semibold text-ink">{session.title}</p>
              <p className="mt-1 font-mono text-xs text-graphite">{formatDateTime(session.dateTime)}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function nodeClass(state: "past" | "current" | "future") {
  return cn(
    "relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border-2 font-mono text-sm font-bold",
    state === "past" && "border-success bg-success text-surface",
    state === "current" && "border-accent bg-accent text-surface shadow-[0_0_0_3px_rgba(13,148,136,0.25)]",
    state === "future" && "border-graphite/40 bg-surface text-graphite",
  );
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(value);
}

function formatDateTime(value: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}
