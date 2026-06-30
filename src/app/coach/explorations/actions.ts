"use server";

import { AuthAction, AuthResult, Role } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { logAuthEvent } from "@/lib/auth/audit";
import { explorationSchema } from "@/lib/validation/explorations";
import { requireProgramOwner } from "@/lib/domain/programs";
import {
  assertExplorationExactlyOneFk,
  requireExplorationOwner,
  requireExplorationForStudent,
  getExplorationSubmissions as getExplorationSubmissionsDomain,
  addFeedback as addFeedbackDomain,
  getStudentExplorations as getStudentExplorationsDomain,
  submitExploration as submitExplorationDomain,
  getStudentSubmission as getStudentSubmissionDomain,
} from "@/lib/domain/explorations";
import { AuthorizationError, ValidationDomainError } from "@/lib/domain/errors";

type Actor = { id: string; role: Role };

function requireCoach(actor: Actor) {
  if (actor.role !== Role.COACH) {
    throw new AuthorizationError("Only coaches can perform this action");
  }
}

function requireStudent(actor: Actor) {
  if (actor.role !== Role.STUDENT) {
    throw new AuthorizationError("Only students can perform this action");
  }
}

export async function createExploration(
  actor: Actor,
  input: {
    title: string;
    description: string;
    dueDate?: string;
    programId?: string;
    sessionId?: string;
  },
) {
  requireCoach(actor);

  const parsed = explorationSchema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationDomainError(parsed.error.errors[0].message);
  }

  const data = parsed.data;
  assertExplorationExactlyOneFk(data);

  if (data.programId) {
    await requireProgramOwner(data.programId, actor.id);
  }

  if (data.sessionId) {
    const session = await prisma.session.findUnique({
      where: { id: data.sessionId },
      include: { cohort: { include: { program: true } } },
    });
    if (!session || session.cohort.program.coachId !== actor.id) {
      throw new AuthorizationError("Not authorized to access this session");
    }
  }

  const exploration = await prisma.exploration.create({
    data: {
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
      programId: data.programId,
      sessionId: data.sessionId,
    },
  });

  await logAuthEvent({
    actorId: actor.id,
    action: AuthAction.EXPLORATION_CREATED,
    result: AuthResult.SUCCESS,
    metadata: { explorationId: exploration.id },
  }).catch(() => {});

  return exploration;
}

export async function getExplorationSubmissions(
  actor: Actor,
  explorationId: string,
) {
  requireCoach(actor);
  return getExplorationSubmissionsDomain(explorationId, actor.id);
}

export async function addFeedback(
  actor: Actor,
  submissionId: string,
  feedback: string,
) {
  requireCoach(actor);
  return addFeedbackDomain(submissionId, feedback, actor.id);
}

export async function getStudentExplorations(
  actor: Actor,
  filters: { programId?: string } | { sessionId?: string },
) {
  requireStudent(actor);
  return getStudentExplorationsDomain(actor.id, filters);
}

export async function submitExploration(
  actor: Actor,
  explorationId: string,
  responseText: string,
) {
  requireStudent(actor);
  return submitExplorationDomain(explorationId, responseText, actor.id);
}

export async function getStudentSubmission(
  actor: Actor,
  explorationId: string,
) {
  requireStudent(actor);
  return getStudentSubmissionDomain(explorationId, actor.id);
}
