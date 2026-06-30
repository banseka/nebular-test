import { AuthAction, AuthResult, Difficulty, Domain, Prisma, ProgramStatus, Role } from "@prisma/client";
import { InvariantError, AuthorizationError } from "@/lib/domain/errors";
import { prisma } from "@/lib/db/prisma";
import { logAuthEvent } from "@/lib/auth/audit";
import type { CreateProgramInput, UpdateProgramInput } from "@/lib/validation/programs";

export function assertCoachRole(user: { role: Role }) {
  if (user.role !== Role.COACH) {
    throw new InvariantError("coachId must reference a COACH user");
  }
}

export function assertProgramSizing(input: {
  sessionsCount: number;
  recommendedCohortSize: number;
  maxCohortSize: number;
}) {
  if (input.sessionsCount < 2 || input.sessionsCount > 4) {
    throw new InvariantError("sessionsCount must be between 2 and 4");
  }
  if (input.maxCohortSize < 1 || input.maxCohortSize > 20) {
    throw new InvariantError("maxCohortSize must be between 1 and 20");
  }
  if (input.recommendedCohortSize > input.maxCohortSize) {
    throw new InvariantError("recommendedCohortSize must not exceed maxCohortSize");
  }
}

export async function requireProgramOwner(programId: string, userId: string) {
  const program = await prisma.program.findUnique({ where: { id: programId } });
  if (!program || program.coachId !== userId) {
    throw new AuthorizationError("Not authorized to access this program");
  }
  return program;
}

export async function getCoachPrograms(coachId: string) {
  return prisma.program.findMany({
    where: { coachId },
    select: {
      id: true,
      title: true,
      domain: true,
      status: true,
      _count: { select: { cohorts: true } },
    },
    orderBy: { id: "desc" },
  });
}

export async function getProgramById(programId: string) {
  return prisma.program.findUnique({ where: { id: programId } });
}

export type PublishedProgramFilters = {
  title?: string;
  domain?: Domain;
  coachName?: string;
};

export function buildPublishedProgramWhere(
  filters: PublishedProgramFilters = {},
): Prisma.ProgramWhereInput {
  return {
    status: ProgramStatus.PUBLISHED,
    ...(filters.title
      ? { title: { contains: filters.title, mode: "insensitive" } }
      : {}),
    ...(filters.domain ? { domain: filters.domain } : {}),
    ...(filters.coachName
      ? {
          coach: {
            name: { contains: filters.coachName, mode: "insensitive" },
          },
        }
      : {}),
  };
}

export async function getPublishedPrograms(filters: PublishedProgramFilters = {}) {
  return prisma.program.findMany({
    where: buildPublishedProgramWhere(filters),
    select: {
      id: true,
      title: true,
      description: true,
      domain: true,
      difficulty: true,
      targetAudience: true,
      sessionsCount: true,
      recommendedCohortSize: true,
      maxCohortSize: true,
      learningOutcomes: true,
      coach: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { title: "asc" },
  });
}

export async function getPublishedProgramDetail(programId: string) {
  return prisma.program.findFirst({
    where: {
      id: programId,
      status: ProgramStatus.PUBLISHED,
    },
    select: {
      id: true,
      title: true,
      description: true,
      domain: true,
      difficulty: true,
      targetAudience: true,
      sessionsCount: true,
      recommendedCohortSize: true,
      maxCohortSize: true,
      learningOutcomes: true,
      coach: {
        select: {
          id: true,
          name: true,
        },
      },
      cohorts: {
        select: {
          id: true,
          startDate: true,
          endDate: true,
          maxParticipants: true,
          status: true,
          sessions: {
            select: {
              id: true,
              title: true,
              dateTime: true,
              durationMinutes: true,
              order: true,
            },
            orderBy: { order: "asc" },
          },
          _count: { select: { enrollments: true } },
        },
        orderBy: { startDate: "asc" },
      },
    },
  });
}

export async function createProgram(
  actor: { id: string; role: Role },
  input: CreateProgramInput,
) {
  assertCoachRole(actor);
  assertProgramSizing(input);

  const program = await prisma.program.create({
    data: {
      title: input.title,
      description: input.description,
      domain: input.domain,
      targetAudience: input.targetAudience,
      difficulty: input.difficulty,
      sessionsCount: input.sessionsCount,
      recommendedCohortSize: input.recommendedCohortSize,
      maxCohortSize: input.maxCohortSize,
      learningOutcomes: input.learningOutcomes,
      coachId: actor.id,
    },
    select: { id: true, title: true, status: true },
  });

  await logAuthEvent({
    actorId: actor.id,
    action: AuthAction.PROGRAM_CREATED,
    result: AuthResult.SUCCESS,
    metadata: { programId: program.id, title: program.title },
  }).catch(() => {});

  return program;
}

export async function updateProgram(
  actor: { id: string; role: Role },
  programId: string,
  input: UpdateProgramInput,
) {
  const program = await requireProgramOwner(programId, actor.id);
  assertCoachRole(actor);
  assertProgramSizing(input);

  if (input.status === ProgramStatus.PUBLISHED && !programFieldsComplete(input)) {
    throw new InvariantError("Cannot publish a program with incomplete fields");
  }

  const { status, ...fieldUpdates } = input;
  const updated = await prisma.program.update({
    where: { id: programId },
    data: {
      ...fieldUpdates,
      ...(status !== undefined ? { status } : {}),
    },
    select: { id: true, title: true, status: true },
  });

  await logAuthEvent({
    actorId: actor.id,
    action: AuthAction.PROGRAM_UPDATED,
    result: AuthResult.SUCCESS,
    metadata: { programId, status: updated.status },
  }).catch(() => {});

  return { program: updated, oldSessionsCount: program.sessionsCount };
}

export async function publishProgram(actor: { id: string; role: Role }, programId: string) {
  const program = await requireProgramOwner(programId, actor.id);
  assertCoachRole(actor);

  if (program.status !== ProgramStatus.DRAFT) {
    throw new InvariantError("Only DRAFT programs can be published");
  }

  if (!programFieldsComplete(program)) {
    throw new InvariantError("Cannot publish a program with incomplete fields");
  }

  const updated = await prisma.program.update({
    where: { id: programId },
    data: { status: ProgramStatus.PUBLISHED },
    select: { id: true, title: true, status: true },
  });

  await logAuthEvent({
    actorId: actor.id,
    action: AuthAction.PROGRAM_PUBLISHED,
    result: AuthResult.SUCCESS,
    metadata: { programId },
  }).catch(() => {});

  return updated;
}

export async function unpublishProgram(actor: { id: string; role: Role }, programId: string) {
  const program = await requireProgramOwner(programId, actor.id);
  assertCoachRole(actor);

  if (program.status !== ProgramStatus.PUBLISHED) {
    throw new InvariantError("Only PUBLISHED programs can be returned to DRAFT");
  }

  const updated = await prisma.program.update({
    where: { id: programId },
    data: { status: ProgramStatus.DRAFT },
    select: { id: true, title: true, status: true },
  });

  await logAuthEvent({
    actorId: actor.id,
    action: AuthAction.PROGRAM_UPDATED,
    result: AuthResult.SUCCESS,
    metadata: { programId, status: ProgramStatus.DRAFT },
  }).catch(() => {});

  return updated;
}

export async function archiveProgram(actor: { id: string; role: Role }, programId: string) {
  const program = await requireProgramOwner(programId, actor.id);
  assertCoachRole(actor);

  if (program.status !== ProgramStatus.PUBLISHED) {
    throw new InvariantError("Only PUBLISHED programs can be archived");
  }

  const updated = await prisma.program.update({
    where: { id: programId },
    data: { status: ProgramStatus.ARCHIVED },
    select: { id: true, title: true, status: true },
  });

  await logAuthEvent({
    actorId: actor.id,
    action: AuthAction.PROGRAM_ARCHIVED,
    result: AuthResult.SUCCESS,
    metadata: { programId },
  }).catch(() => {});

  return updated;
}

function programFieldsComplete(input: Record<string, unknown>): boolean {
  const required = ["title", "description", "domain", "targetAudience", "difficulty", "sessionsCount", "maxCohortSize"];
  return required.every((f) => {
    const val = input[f as keyof typeof input];
    return val !== undefined && val !== null && val !== "";
  });
}
