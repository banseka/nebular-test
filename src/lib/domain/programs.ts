import { Role } from "@prisma/client";
import { InvariantError } from "@/lib/domain/errors";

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
