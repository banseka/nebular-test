import { normalizeScheduleRail, type ScheduleRailData } from "@/lib/domain/schedule-rail";
import { cn } from "@/lib/utils";

export function SessionRail({ schedule }: { schedule: ScheduleRailData }) {
  const rail = normalizeScheduleRail(schedule);

  if (rail.items.length === 0) {
    return (
      <div className="rounded-md border border-slate/20 bg-slate/5 p-4 text-sm text-slate">
        No sessions have been scheduled yet.
      </div>
    );
  }

  return (
    <div className="mt-4" data-session-rail>
      <div className="hidden min-h-32 sm:block">
        <div className="relative mx-20 pt-10">
          <div className="absolute left-0 right-0 top-14 h-px bg-slate/30" />
          {rail.items.map((session) => (
            <div
              key={session.id}
              className="absolute top-5 w-36 -translate-x-1/2 text-center"
              style={{ left: `${session.position}%` }}
            >
              <span className={nodeClass(session.state)}>{session.order}</span>
              <p className="mt-3 truncate text-sm font-semibold text-ink">{session.title}</p>
              <p className="mt-1 font-mono text-xs text-slate">{formatDate(session.dateTime)}</p>
            </div>
          ))}
        </div>
      </div>

      <ol className="space-y-3 sm:hidden">
        {rail.items.map((session) => (
          <li key={session.id} className="flex gap-3 rounded-md border border-slate/20 bg-paper p-3">
            <span className={nodeClass(session.state)}>{session.order}</span>
            <div>
              <p className="text-sm font-semibold text-ink">{session.title}</p>
              <p className="mt-1 font-mono text-xs text-slate">{formatDateTime(session.dateTime)}</p>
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
    state === "past" && "border-moss bg-moss text-paper",
    state === "current" && "border-signal bg-signal text-ink shadow-focus",
    state === "future" && "border-slate bg-paper text-slate",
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
