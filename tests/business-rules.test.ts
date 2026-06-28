import { CohortStatus, Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { statusAfterEnrollment } from "@/lib/domain/cohorts";
import { assertCanEnroll } from "@/lib/domain/enrollments";
import { InvariantError } from "@/lib/domain/errors";
import { assertProgramSizing } from "@/lib/domain/programs";
import { assertCohortSessions } from "@/lib/domain/cohorts";

const cohort = {
  startDate: new Date("2026-07-01T00:00:00.000Z"),
  endDate: new Date("2026-07-31T23:59:59.000Z")
};

describe("business rules", () => {
  it("rejects invalid program session counts and capacity values", () => {
    expect(() =>
      assertProgramSizing({
        sessionsCount: 1,
        recommendedCohortSize: 3,
        maxCohortSize: 10
      })
    ).toThrow(InvariantError);
    expect(() =>
      assertProgramSizing({
        sessionsCount: 3,
        recommendedCohortSize: 3,
        maxCohortSize: 21
      })
    ).toThrow(InvariantError);
    expect(() =>
      assertProgramSizing({
        sessionsCount: 3,
        recommendedCohortSize: 4,
        maxCohortSize: 3
      })
    ).toThrow(InvariantError);
  });

  it("requires cohort session count to match the program", () => {
    expect(() =>
      assertCohortSessions(cohort, { sessionsCount: 3 }, [
        { dateTime: new Date("2026-07-02T12:00:00.000Z"), order: 1 },
        { dateTime: new Date("2026-07-03T12:00:00.000Z"), order: 2 }
      ])
    ).toThrow(InvariantError);
  });

  it("requires session dates and order to be valid within a cohort", () => {
    expect(() =>
      assertCohortSessions(cohort, { sessionsCount: 2 }, [
        { dateTime: new Date("2026-06-30T12:00:00.000Z"), order: 1 },
        { dateTime: new Date("2026-07-03T12:00:00.000Z"), order: 2 }
      ])
    ).toThrow(InvariantError);

    expect(() =>
      assertCohortSessions(cohort, { sessionsCount: 2 }, [
        { dateTime: new Date("2026-07-02T12:00:00.000Z"), order: 1 },
        { dateTime: new Date("2026-07-03T12:00:00.000Z"), order: 1 }
      ])
    ).toThrow(InvariantError);
  });

  it("rejects duplicate and non-student enrollments", () => {
    expect(() =>
      assertCanEnroll({
        student: { role: Role.COACH },
        cohort: { status: CohortStatus.OPEN, maxParticipants: 3 },
        existingEnrollmentCount: 0,
        alreadyEnrolled: false
      })
    ).toThrow(InvariantError);

    expect(() =>
      assertCanEnroll({
        student: { role: Role.STUDENT },
        cohort: { status: CohortStatus.OPEN, maxParticipants: 3 },
        existingEnrollmentCount: 0,
        alreadyEnrolled: true
      })
    ).toThrow(InvariantError);
  });

  it("rejects full or closed cohorts and transitions open cohorts to full", () => {
    expect(() =>
      assertCanEnroll({
        student: { role: Role.STUDENT },
        cohort: { status: CohortStatus.CLOSED, maxParticipants: 3 },
        existingEnrollmentCount: 0,
        alreadyEnrolled: false
      })
    ).toThrow(InvariantError);

    expect(() =>
      assertCanEnroll({
        student: { role: Role.STUDENT },
        cohort: { status: CohortStatus.OPEN, maxParticipants: 2 },
        existingEnrollmentCount: 2,
        alreadyEnrolled: false
      })
    ).toThrow(InvariantError);

    expect(
      statusAfterEnrollment({
        status: CohortStatus.OPEN,
        enrollmentCount: 3,
        maxParticipants: 3
      })
    ).toBe(CohortStatus.FULL);
  });
});
