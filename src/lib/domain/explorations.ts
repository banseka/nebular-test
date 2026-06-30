import { AuthAction, AuthResult, Role } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { logAuthEvent } from "@/lib/auth/audit";
import { AuthorizationError, InvariantError } from "@/lib/domain/errors";

type Actor = { id: string; role: Role };

export function assertExplorationExactlyOneFk(input: {
  programId?: string | null;
  sessionId?: string | null;
}) {
  if (input.programId && input.sessionId) {
    throw new InvariantError("programId and sessionId cannot both be set");
  }
  if (!input.programId && !input.sessionId) {
    throw new InvariantError("programId or sessionId is required");
  }
}

export async function requireExplorationOwner(explorationId: string, userId: string) {
  const exploration = await prisma.exploration.findUnique({
    where: { id: explorationId },
    include: {
      program: true,
      session: { include: { cohort: { include: { program: true } } } },
    },
  });

  if (!exploration) {
    throw new AuthorizationError("Exploration not found");
  }

  let coachId: string | null = null;
  if (exploration.programId && exploration.program) {
    coachId = exploration.program.coachId;
  } else if (exploration.sessionId && exploration.session) {
    coachId = exploration.session.cohort.program.coachId;
  }

  if (coachId !== userId) {
    throw new AuthorizationError("Not authorized to access this exploration");
  }

  return exploration;
}

export async function requireExplorationForStudent(explorationId: string, studentId: string) {
  const exploration = await prisma.exploration.findUnique({
    where: { id: explorationId },
    include: {
      program: true,
      session: { include: { cohort: true } },
    },
  });

  if (!exploration) {
    throw new AuthorizationError("Exploration not found");
  }

  let cohortId: string | null = null;
  if (exploration.programId) {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        studentId,
        cohort: { programId: exploration.programId },
      },
    });
    if (!enrollment) {
      throw new AuthorizationError("Exploration not found");
    }
  } else if (exploration.sessionId && exploration.session) {
    cohortId = exploration.session.cohortId;
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        studentId,
        cohortId,
      },
    });
    if (!enrollment) {
      throw new AuthorizationError("Exploration not found");
    }
  }

  return exploration;
}

export async function getExplorationSubmissions(explorationId: string, userId: string) {
  await requireExplorationOwner(explorationId, userId);

  return prisma.explorationSubmission.findMany({
    where: { explorationId },
    include: { student: { select: { id: true, name: true } } },
    orderBy: { submittedAt: "desc" },
  });
}

export async function addFeedback(
  submissionId: string,
  feedback: string,
  userId: string,
) {
  const submission = await prisma.explorationSubmission.findUnique({
    where: { id: submissionId },
    include: { exploration: true },
  });

  if (!submission) {
    throw new InvariantError("Submission not found");
  }

  await requireExplorationOwner(submission.explorationId, userId);

  const updated = await prisma.explorationSubmission.update({
    where: { id: submissionId },
    data: { feedback },
  });

  await logAuthEvent({
    actorId: userId,
    action: AuthAction.FEEDBACK_ADDED,
    result: AuthResult.SUCCESS,
    metadata: { submissionId, explorationId: submission.explorationId },
  }).catch(() => {});

  return updated;
}

export async function getStudentExplorations(studentId: string, filters: { programId?: string } | { sessionId?: string }) {
  if ("programId" in filters && filters.programId) {
    const enrolled = await prisma.enrollment.findFirst({
      where: {
        studentId,
        cohort: { programId: filters.programId },
      },
    });
    if (!enrolled) return [];

    return prisma.exploration.findMany({
      where: { programId: filters.programId },
      orderBy: { createdAt: "desc" },
    });
  }

  if ("sessionId" in filters && filters.sessionId) {
    const session = await prisma.session.findUnique({
      where: { id: filters.sessionId },
      select: { cohortId: true },
    });
    if (!session) return [];

    const enrolled = await prisma.enrollment.findFirst({
      where: { studentId, cohortId: session.cohortId },
    });
    if (!enrolled) return [];

    return prisma.exploration.findMany({
      where: { sessionId: filters.sessionId },
      orderBy: { createdAt: "desc" },
    });
  }

  return [];
}

export async function submitExploration(
  explorationId: string,
  responseText: string,
  studentId: string,
) {
  await requireExplorationForStudent(explorationId, studentId);

  const submission = await prisma.explorationSubmission.upsert({
    where: { explorationId_studentId: { explorationId, studentId } },
    create: { explorationId, studentId, responseText },
    update: { responseText, submittedAt: new Date() },
  });

  await logAuthEvent({
    actorId: studentId,
    action: AuthAction.EXPLORATION_SUBMITTED,
    result: AuthResult.SUCCESS,
    metadata: { explorationId, submissionId: submission.id },
  }).catch(() => {});

  return submission;
}

export async function getStudentSubmission(explorationId: string, studentId: string) {
  return prisma.explorationSubmission.findUnique({
    where: { explorationId_studentId: { explorationId, studentId } },
  });
}
