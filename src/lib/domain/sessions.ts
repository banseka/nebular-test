import { InvariantError } from "@/lib/domain/errors";
import { isWithinDateRange } from "@/lib/validation/common";

export type SessionCandidate = {
  dateTime: Date;
  order: number;
};

export function assertSessionWithinCohort(
  session: { dateTime: Date },
  cohort: { startDate: Date; endDate: Date }
) {
  if (!isWithinDateRange(session.dateTime, cohort.startDate, cohort.endDate)) {
    throw new InvariantError("session dateTime must be within cohort date range");
  }
}

export function assertUniqueSessionOrders(sessions: Array<{ order: number }>) {
  const orders = new Set<number>();
  for (const session of sessions) {
    if (orders.has(session.order)) {
      throw new InvariantError("session order must be unique within cohort");
    }
    orders.add(session.order);
  }
}
