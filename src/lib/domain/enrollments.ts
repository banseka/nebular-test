import { CohortStatus, Prisma, ProgramStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { AuthorizationError, InvariantError } from "@/lib/domain/errors";

export const COHORT_FULL_ERROR = "Cohort is full";
export const ALREADY_ENROLLED_ERROR = "Already enrolled in this cohort";
export const COHORT_NOT_OPEN_ERROR = "Cohort is not open for enrollment";

type EnrollmentActor = { id: string; role: Role };

export function assertCanEnroll(input: {
  student: { role: Role };
  cohort: { status: CohortStatus; maxParticipants: number };
  existingEnrollmentCount: number;
  alreadyEnrolled: boolean;
}) {
  if (input.student.role !== Role.STUDENT) {
    throw new AuthorizationError("Only students can enroll in cohorts");
  }
  if (input.alreadyEnrolled) {
    throw new InvariantError(ALREADY_ENROLLED_ERROR);
  }
  if (input.cohort.status === CohortStatus.FULL) {
    throw new InvariantError(COHORT_FULL_ERROR);
  }
  if (input.cohort.status !== CohortStatus.OPEN) {
    throw new InvariantError(COHORT_NOT_OPEN_ERROR);
  }
  if (input.existingEnrollmentCount >= input.cohort.maxParticipants) {
    throw new InvariantError(COHORT_FULL_ERROR);
  }
}

export async function enrollStudentInCohort(
  actor: EnrollmentActor,
  input: { cohortId: string },
) {
  if (actor.role !== Role.STUDENT) {
    throw new AuthorizationError("Only students can enroll in cohorts");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const cohort = await tx.cohort.findUnique({
        where: { id: input.cohortId },
        include: {
          program: { select: { status: true } },
          _count: { select: { enrollments: true } },
        },
      });

      if (!cohort || cohort.program.status !== ProgramStatus.PUBLISHED) {
        throw new InvariantError("Cohort is not available for enrollment");
      }

      assertCanEnroll({
        student: actor,
        cohort,
        existingEnrollmentCount: cohort._count.enrollments,
        alreadyEnrolled: false,
      });

      const enrollment = await tx.enrollment.create({
        data: {
          studentId: actor.id,
          cohortId: cohort.id,
        },
        select: { id: true },
      });

      const enrollmentCount = await tx.enrollment.count({
        where: { cohortId: cohort.id },
      });

      const cohortStatus =
        enrollmentCount === cohort.maxParticipants
          ? CohortStatus.FULL
          : cohort.status;

      if (cohortStatus === CohortStatus.FULL && cohort.status !== CohortStatus.FULL) {
        await tx.cohort.update({
          where: { id: cohort.id },
          data: { status: CohortStatus.FULL },
        });
      }

      return {
        enrollmentId: enrollment.id,
        cohortStatus,
      };
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  } catch (error) {
    if (isUniqueEnrollmentError(error)) {
      throw new InvariantError(ALREADY_ENROLLED_ERROR);
    }
    throw error;
  }
}

export async function getStudentEnrollments(studentId: string) {
  return prisma.enrollment.findMany({
    where: { studentId },
    select: {
      id: true,
      enrolledAt: true,
      cohort: {
        select: {
          id: true,
          startDate: true,
          endDate: true,
          maxParticipants: true,
          status: true,
          _count: { select: { enrollments: true } },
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
          program: {
            select: {
              id: true,
              title: true,
              coach: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });
}

function isUniqueEnrollmentError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}
