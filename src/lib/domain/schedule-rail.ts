export type ScheduleRailSession = {
  id: string;
  title: string;
  dateTime: Date;
  durationMinutes: number;
  order: number;
};

export type ScheduleRailData = {
  cohortId: string;
  startDate: Date;
  endDate: Date;
  sessions: ScheduleRailSession[];
};

export type ScheduleRailItem = ScheduleRailSession & {
  position: number;
  state: "past" | "current" | "future";
};

export type NormalizedScheduleRail = {
  cohortId: string;
  startDate: Date;
  endDate: Date;
  items: ScheduleRailItem[];
};

export function normalizeScheduleRail(input: ScheduleRailData, now = new Date()): NormalizedScheduleRail {
  const sorted = input.sessions.slice().sort((a, b) => a.order - b.order);
  const currentIndex = sorted.findIndex((session) => session.dateTime.getTime() >= now.getTime());
  const activeIndex = currentIndex === -1 ? -1 : currentIndex;

  return {
    cohortId: input.cohortId,
    startDate: input.startDate,
    endDate: input.endDate,
    items: sorted.map((session, index) => ({
      ...session,
      position: positionWithinRange(session.dateTime, input.startDate, input.endDate),
      state:
        activeIndex === index
          ? "current"
          : session.dateTime.getTime() < now.getTime()
            ? "past"
            : "future",
    })),
  };
}

function positionWithinRange(date: Date, start: Date, end: Date) {
  const startTime = start.getTime();
  const endTime = end.getTime();
  const span = endTime - startTime;

  if (span <= 0) {
    return 0;
  }

  const raw = ((date.getTime() - startTime) / span) * 100;
  return Math.max(0, Math.min(100, raw));
}
