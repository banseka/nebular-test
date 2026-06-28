import { CohortStatus, Role } from "@prisma/client";
import { InvariantError } from "@/lib/domain/errors";

export function assertCanEnroll(input: {
  student: { role: Role };
  cohort: { status: CohortStatus; maxParticipants: number };
  existingEnrollmentCount: number;
  alreadyEnrolled: boolean;
}) {
  if (input.student.role !== Role.STUDENT) {
    throw new InvariantError("studentId must reference a STUDENT user");
  }
  if (input.alreadyEnrolled) {
    throw new InvariantError("student is already enrolled in this cohort");
  }
  if (input.cohort.status !== CohortStatus.OPEN) {
    throw new InvariantError("cohort is not open for enrollment");
  }
  if (input.existingEnrollmentCount >= input.cohort.maxParticipants) {
    throw new InvariantError("cohort is full");
  }
}
