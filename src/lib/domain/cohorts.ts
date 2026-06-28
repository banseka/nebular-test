import { CohortStatus } from "@prisma/client";
import { InvariantError } from "@/lib/domain/errors";
import { assertSessionWithinCohort, assertUniqueSessionOrders, type SessionCandidate } from "@/lib/domain/sessions";

export function assertCohortCapacity(
  cohort: { maxParticipants: number },
  program: { maxCohortSize: number }
) {
  if (cohort.maxParticipants < 1 || cohort.maxParticipants > 20) {
    throw new InvariantError("maxParticipants must be between 1 and 20");
  }
  if (cohort.maxParticipants > program.maxCohortSize) {
    throw new InvariantError("maxParticipants must not exceed program maxCohortSize");
  }
}

export function assertCohortSessions(
  cohort: { startDate: Date; endDate: Date },
  program: { sessionsCount: number },
  sessions: SessionCandidate[]
) {
  if (sessions.length !== program.sessionsCount) {
    throw new InvariantError("cohort session count must match program sessionsCount");
  }
  assertUniqueSessionOrders(sessions);
  for (const session of sessions) {
    assertSessionWithinCohort(session, cohort);
  }
}

export function statusAfterEnrollment(input: {
  status: CohortStatus;
  enrollmentCount: number;
  maxParticipants: number;
}) {
  if (
    input.status === CohortStatus.OPEN &&
    input.enrollmentCount >= input.maxParticipants
  ) {
    return CohortStatus.FULL;
  }
  return input.status;
}
