import { AuthAction, AuthResult, CohortStatus, ProgramStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { logAuthEvent } from "@/lib/auth/audit";
import { InvariantError, AuthorizationError } from "@/lib/domain/errors";
import { assertCoachRole, requireProgramOwner } from "@/lib/domain/programs";
import { assertSessionWithinCohort, assertUniqueSessionOrders, type SessionCandidate } from "@/lib/domain/sessions";
import type { CreateCohortInput, UpdateCohortInput, UpdateSessionInput } from "@/lib/validation/cohorts";

type Actor = { id: string; role: Role };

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
  assertSequentialSessionOrders(sessions, program.sessionsCount);
  for (const session of sessions) {
    assertSessionWithinCohort(session, cohort);
  }
}

export function assertCanCreateCohort(
  cohort: { startDate: Date; endDate: Date; maxParticipants: number },
  program: { status: ProgramStatus; maxCohortSize: number },
) {
  assertCohortDateRange(cohort);
  if (program.status !== ProgramStatus.PUBLISHED) {
    throw new InvariantError("Cohorts can only be created for published programs");
  }
  assertCohortCapacity(cohort, program);
}

export function assertCohortDateRange(cohort: { startDate: Date; endDate: Date }) {
  if (cohort.endDate.getTime() <= cohort.startDate.getTime()) {
    throw new InvariantError("endDate must be after startDate");
  }
}

export function assertSequentialSessionOrders(
  sessions: Array<{ order: number }>,
  expectedCount = sessions.length,
) {
  assertUniqueSessionOrders(sessions);
  const orders = sessions.map((session) => session.order).sort((a, b) => a - b);
  for (let index = 0; index < expectedCount; index += 1) {
    if (orders[index] !== index + 1) {
      throw new InvariantError("session order must be sequential within cohort");
    }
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

export function autoScheduleSessions(input: {
  startDate: Date;
  endDate: Date;
  sessions: Array<{ order: number }>;
}) {
  assertCohortDateRange(input);
  assertSequentialSessionOrders(input.sessions);

  const count = input.sessions.length;
  if (count === 0) {
    return [];
  }

  const start = startOfUtcDay(input.startDate).getTime();
  const end = startOfUtcDay(input.endDate).getTime();
  const interval = count === 1 ? 0 : (end - start) / (count - 1);

  return input.sessions
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((session, index) => ({
      order: session.order,
      dateTime: new Date(Math.round(start + interval * index)),
    }));
}

export async function requireCohortOwner(cohortId: string, userId: string) {
  const cohort = await prisma.cohort.findUnique({
    where: { id: cohortId },
    include: { program: true },
  });

  if (!cohort || cohort.program.coachId !== userId) {
    throw new AuthorizationError("Not authorized to access this cohort");
  }

  return cohort;
}

export async function getProgramCohorts(programId: string) {
  return prisma.cohort.findMany({
    where: { programId },
    select: {
      id: true,
      startDate: true,
      endDate: true,
      maxParticipants: true,
      status: true,
      _count: { select: { sessions: true } },
    },
    orderBy: { startDate: "asc" },
  });
}

export async function getCohortById(cohortId: string) {
  return prisma.cohort.findUnique({
    where: { id: cohortId },
    include: {
      program: true,
      sessions: { orderBy: { order: "asc" } },
    },
  });
}

export async function createCohort(actor: Actor, input: CreateCohortInput) {
  assertCoachRole(actor);
  if ("sessions" in input) {
    throw new InvariantError("Session payload is not accepted during cohort creation");
  }
  assertCohortDateRange(input);

  const program = await requireProgramOwner(input.programId, actor.id);
  assertCanCreateCohort(input, program);

  const generatedSessions = buildGeneratedSessions(input, program.sessionsCount);
  assertCohortSessions(input, program, generatedSessions);

  const cohort = await prisma.cohort.create({
    data: {
      programId: program.id,
      startDate: input.startDate,
      endDate: input.endDate,
      maxParticipants: input.maxParticipants,
      status: CohortStatus.OPEN,
      sessions: {
        create: generatedSessions.map((session) => ({
          title: `Session ${session.order}`,
          description: `Session ${session.order} for ${program.title}`,
          dateTime: session.dateTime,
          durationMinutes: 45,
          order: session.order,
        })),
      },
    },
    include: { sessions: { orderBy: { order: "asc" } } },
  });

  await logAuthEvent({
    actorId: actor.id,
    action: AuthAction.COHORT_CREATED,
    result: AuthResult.SUCCESS,
    metadata: { cohortId: cohort.id, programId: program.id },
  }).catch(() => {});

  return cohort;
}

export async function updateCohort(actor: Actor, input: UpdateCohortInput) {
  assertCoachRole(actor);
  await requireCohortOwner(input.cohortId, actor.id);

  const cohort = await prisma.cohort.update({
    where: { id: input.cohortId },
    data: { status: input.status },
    select: { id: true, status: true },
  });

  await logAuthEvent({
    actorId: actor.id,
    action: AuthAction.COHORT_UPDATED,
    result: AuthResult.SUCCESS,
    metadata: { cohortId: cohort.id, status: cohort.status },
  }).catch(() => {});

  return cohort;
}

export async function updateSessions(
  actor: Actor,
  cohortId: string,
  sessions: UpdateSessionInput[],
) {
  assertCoachRole(actor);
  const cohort = await requireCohortOwner(cohortId, actor.id);

  assertCohortSessions(cohort, cohort.program, sessions);

  const existing = await prisma.session.findMany({
    where: { cohortId },
    select: { id: true },
  });
  const existingIds = new Set(existing.map((session) => session.id));

  if (sessions.length !== existing.length || sessions.some((session) => !existingIds.has(session.id))) {
    throw new AuthorizationError("Not authorized to update one or more sessions");
  }

  await prisma.$transaction(async (tx) => {
    for (const session of sessions) {
      await tx.session.update({
        where: { id: session.id },
        data: { order: -session.order },
      });
    }

    for (const session of sessions) {
      await tx.session.update({
        where: { id: session.id },
        data: {
          title: session.title,
          description: session.description,
          dateTime: session.dateTime,
          durationMinutes: session.durationMinutes,
          order: session.order,
        },
      });
    }
  });

  await logAuthEvent({
    actorId: actor.id,
    action: AuthAction.SESSION_UPDATED,
    result: AuthResult.SUCCESS,
    metadata: { cohortId, sessionCount: sessions.length },
  }).catch(() => {});
}

function buildGeneratedSessions(
  cohort: { startDate: Date; endDate: Date },
  sessionsCount: number,
) {
  return autoScheduleSessions({
    startDate: cohort.startDate,
    endDate: cohort.endDate,
    sessions: Array.from({ length: sessionsCount }, (_, index) => ({ order: index + 1 })),
  });
}

function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}
