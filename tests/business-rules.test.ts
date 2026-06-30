import { CohortStatus, Domain, ProgramStatus, Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { autoScheduleSessions, assertCanCreateCohort, assertCohortCapacity, createCohort, statusAfterEnrollment } from "@/lib/domain/cohorts";
import { assertCanEnroll } from "@/lib/domain/enrollments";
import { InvariantError } from "@/lib/domain/errors";
import { assertProgramSizing } from "@/lib/domain/programs";
import { assertCohortSessions } from "@/lib/domain/cohorts";
import { buildPublishedProgramWhere } from "@/lib/domain/programs";
import { ALREADY_ENROLLED_ERROR, COHORT_FULL_ERROR } from "@/lib/domain/enrollments";
import { createCohortSchema } from "@/lib/validation/cohorts";
import { createProgramSchema, updateProgramSchema } from "@/lib/validation/programs";
import { updateCohortSchema, updateSessionsSchema } from "@/lib/validation/cohorts";

const cohort = {
  startDate: new Date("2026-07-01T00:00:00.000Z"),
  endDate: new Date("2026-07-31T23:59:59.000Z")
};

const validProgramInput = {
  title: "Test Program",
  description: "A test program description",
  domain: "DATA",
  targetAudience: "Beginners",
  difficulty: "BEGINNER",
  sessionsCount: 3,
  recommendedCohortSize: 3,
  maxCohortSize: 10,
  learningOutcomes: ["Learn data analysis"],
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

  it("allows cohort creation only for published programs", () => {
    const input = {
      startDate: new Date("2026-07-01T00:00:00.000Z"),
      endDate: new Date("2026-07-31T00:00:00.000Z"),
      maxParticipants: 6,
    };

    expect(() =>
      assertCanCreateCohort(input, {
        status: ProgramStatus.PUBLISHED,
        maxCohortSize: 10,
      }),
    ).not.toThrow();
    expect(() =>
      assertCanCreateCohort(input, {
        status: ProgramStatus.DRAFT,
        maxCohortSize: 10,
      }),
    ).toThrow(InvariantError);
  });

  it("requires cohort endDate after startDate and maxParticipants between 1 and 20", () => {
    const baseInput = {
      programId: "program-1",
      startDate: "2026-07-31",
      endDate: "2026-07-01",
      maxParticipants: "6",
    };

    expect(createCohortSchema.safeParse(baseInput).success).toBe(false);
    expect(createCohortSchema.safeParse({ ...baseInput, startDate: "2026-07-01", endDate: "2026-07-31", maxParticipants: "0" }).success).toBe(false);
    expect(createCohortSchema.safeParse({ ...baseInput, startDate: "2026-07-01", endDate: "2026-07-31", maxParticipants: "21" }).success).toBe(false);
    expect(createCohortSchema.safeParse({ ...baseInput, startDate: "2026-07-01", endDate: "2026-07-31", maxParticipants: "6" }).success).toBe(true);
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

  it("validates edited session dates remain within cohort bounds", () => {
    expect(() =>
      assertCohortSessions(cohort, { sessionsCount: 2 }, [
        { dateTime: new Date("2026-07-02T12:00:00.000Z"), order: 1 },
        { dateTime: new Date("2026-08-01T12:00:00.000Z"), order: 2 }
      ])
    ).toThrow(InvariantError);
  });

  it("rejects duplicate and non-sequential edited session orders", () => {
    expect(() =>
      assertCohortSessions(cohort, { sessionsCount: 3 }, [
        { dateTime: new Date("2026-07-02T12:00:00.000Z"), order: 1 },
        { dateTime: new Date("2026-07-03T12:00:00.000Z"), order: 1 },
        { dateTime: new Date("2026-07-04T12:00:00.000Z"), order: 3 }
      ])
    ).toThrow(InvariantError);

    expect(() =>
      assertCohortSessions(cohort, { sessionsCount: 3 }, [
        { dateTime: new Date("2026-07-02T12:00:00.000Z"), order: 1 },
        { dateTime: new Date("2026-07-03T12:00:00.000Z"), order: 3 },
        { dateTime: new Date("2026-07-04T12:00:00.000Z"), order: 4 }
      ])
    ).toThrow(InvariantError);
  });

  it("rejects session edits that violate count, order, or date invariants", () => {
    // Post-creation: all sessions must match program.sessionsCount
    expect(() =>
      assertCohortSessions(cohort, { sessionsCount: 3 }, [
        { dateTime: new Date("2026-07-02T12:00:00.000Z"), order: 1 },
        { dateTime: new Date("2026-07-03T12:00:00.000Z"), order: 2 },
      ])
    ).toThrow(InvariantError);

    // Post-creation: session dates must remain within cohort bounds
    expect(() =>
      assertCohortSessions(cohort, { sessionsCount: 2 }, [
        { dateTime: new Date("2026-07-02T12:00:00.000Z"), order: 1 },
        { dateTime: new Date("2026-08-01T12:00:00.000Z"), order: 2 },
      ])
    ).toThrow(InvariantError);

    // Post-creation: orders must remain sequential
    expect(() =>
      assertCohortSessions(cohort, { sessionsCount: 2 }, [
        { dateTime: new Date("2026-07-02T12:00:00.000Z"), order: 2 },
        { dateTime: new Date("2026-07-03T12:00:00.000Z"), order: 3 },
      ])
    ).toThrow(InvariantError);
  });

  it("allows only OPEN and CLOSED cohort status updates while preserving sessions separately", () => {
    expect(updateCohortSchema.safeParse({ cohortId: "cohort-1", status: CohortStatus.OPEN }).success).toBe(true);
    expect(updateCohortSchema.safeParse({ cohortId: "cohort-1", status: CohortStatus.CLOSED }).success).toBe(true);
    expect(updateCohortSchema.safeParse({ cohortId: "cohort-1", status: CohortStatus.FULL }).success).toBe(false);
  });

  it("requires generated session orders to be sequential with no gaps", () => {
    expect(() =>
      assertCohortSessions(cohort, { sessionsCount: 3 }, [
        { dateTime: new Date("2026-07-02T12:00:00.000Z"), order: 1 },
        { dateTime: new Date("2026-07-03T12:00:00.000Z"), order: 2 },
        { dateTime: new Date("2026-07-04T12:00:00.000Z"), order: 4 }
      ])
    ).toThrow(InvariantError);
  });

  it("generates auto-scheduled session dates in order within the cohort range", () => {
    const proposals = autoScheduleSessions({
      startDate: new Date("2026-07-06T00:00:00.000Z"),
      endDate: new Date("2026-07-20T00:00:00.000Z"),
      sessions: [{ order: 1 }, { order: 2 }, { order: 3 }],
    });

    expect(proposals.map((proposal) => proposal.order)).toEqual([1, 2, 3]);
    expect(proposals.map((proposal) => proposal.dateTime.toISOString())).toEqual([
      "2026-07-06T00:00:00.000Z",
      "2026-07-13T00:00:00.000Z",
      "2026-07-20T00:00:00.000Z",
    ]);
  });

  it("rejects client-supplied sessions during cohort creation", async () => {
    // Regression: focused /qa on 2026-06-29 found tampered create payloads
    // with invalid sessions were ignored and still created cohorts.
    await expect(
      createCohort(
        { id: "coach-1", role: Role.COACH },
        {
          programId: "program-1",
          startDate: new Date("2026-07-06T00:00:00.000Z"),
          endDate: new Date("2026-07-20T00:00:00.000Z"),
          maxParticipants: 6,
          sessions: [{ order: 1 }],
        } as any,
      ),
    ).rejects.toThrow("Session payload is not accepted during cohort creation");
  });

  it("does not let auto-schedule proposals bypass session date validation", () => {
    const proposals = autoScheduleSessions({
      startDate: new Date("2026-07-06T00:00:00.000Z"),
      endDate: new Date("2026-07-20T00:00:00.000Z"),
      sessions: [{ order: 1 }, { order: 2 }],
    });

    const result = updateSessionsSchema.safeParse({
      cohortId: "cohort-1",
      sessions: [
        {
          id: "session-1",
          title: "Kickoff",
          description: "",
          dateTime: proposals[0].dateTime,
          durationMinutes: 45,
          order: 1,
        },
        {
          id: "session-2",
          title: "Wrap",
          description: "",
          dateTime: "2026-08-01T00:00:00.000Z",
          durationMinutes: 45,
          order: 2,
        },
      ],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(() =>
        assertCohortSessions(
          { startDate: new Date("2026-07-06T00:00:00.000Z"), endDate: new Date("2026-07-20T00:00:00.000Z") },
          { sessionsCount: 2 },
          result.data.sessions,
        ),
      ).toThrow(InvariantError);
    }
  });

  it("rejects concurrent enrollment when cohort is already at capacity", () => {
    // Two students try to enroll simultaneously in a cohort with 1 remaining spot.
    // The second attempt sees existingEnrollmentCount >= maxParticipants.
    expect(() =>
      assertCanEnroll({
        student: { role: Role.STUDENT },
        cohort: { status: CohortStatus.OPEN, maxParticipants: 1 },
        existingEnrollmentCount: 1,
        alreadyEnrolled: false,
      })
    ).toThrow(COHORT_FULL_ERROR);

    // The DB-level UNIQUE constraint (studentId + cohortId) catches true race conditions.
    // This test verifies the application-level guard prevents enrollment when full.
  });

  it("rejects duplicate and non-student enrollments", () => {
    expect(() =>
      assertCanEnroll({
        student: { role: Role.COACH },
        cohort: { status: CohortStatus.OPEN, maxParticipants: 3 },
        existingEnrollmentCount: 0,
        alreadyEnrolled: false
      })
    ).toThrow("Only students can enroll in cohorts");

    expect(() =>
      assertCanEnroll({
        student: { role: Role.STUDENT },
        cohort: { status: CohortStatus.OPEN, maxParticipants: 3 },
        existingEnrollmentCount: 0,
        alreadyEnrolled: true
      })
    ).toThrow(ALREADY_ENROLLED_ERROR);
  });

  it("enforces cohort capacity boundaries: min 1, max 20", () => {
    expect(() =>
      assertCohortCapacity({ maxParticipants: 0 }, { maxCohortSize: 10 })
    ).toThrow(InvariantError);
    expect(() =>
      assertCohortCapacity({ maxParticipants: 1 }, { maxCohortSize: 10 })
    ).not.toThrow();
    expect(() =>
      assertCohortCapacity({ maxParticipants: 20 }, { maxCohortSize: 20 })
    ).not.toThrow();
    expect(() =>
      assertCohortCapacity({ maxParticipants: 21 }, { maxCohortSize: 20 })
    ).toThrow(InvariantError);
    expect(() =>
      assertCohortCapacity({ maxParticipants: 15 }, { maxCohortSize: 10 })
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
    ).toThrow(COHORT_FULL_ERROR);

    expect(
      statusAfterEnrollment({
        status: CohortStatus.OPEN,
        enrollmentCount: 3,
        maxParticipants: 3
      })
    ).toBe(CohortStatus.FULL);
  });

  it("builds published-only filters with AND semantics", () => {
    const where = buildPublishedProgramWhere({
      title: "data",
      domain: Domain.DATA,
      coachName: "mateo",
    });

    expect(where).toEqual({
      status: ProgramStatus.PUBLISHED,
      title: { contains: "data", mode: "insensitive" },
      domain: Domain.DATA,
      coach: {
        name: { contains: "mateo", mode: "insensitive" },
      },
    });
  });

  it("keeps published-only filtering when no search filters are provided", () => {
    expect(buildPublishedProgramWhere()).toEqual({
      status: ProgramStatus.PUBLISHED,
    });
  });

  describe("createProgramSchema validation", () => {
    it("accepts valid input", () => {
      const result = createProgramSchema.safeParse(validProgramInput);
      expect(result.success).toBe(true);
    });

    it("rejects empty title", () => {
      const result = createProgramSchema.safeParse({ ...validProgramInput, title: "" });
      expect(result.success).toBe(false);
    });

    it("rejects sessionsCount < 2", () => {
      const result = createProgramSchema.safeParse({ ...validProgramInput, sessionsCount: 1 });
      expect(result.success).toBe(false);
    });

    it("rejects sessionsCount > 4", () => {
      const result = createProgramSchema.safeParse({ ...validProgramInput, sessionsCount: 5 });
      expect(result.success).toBe(false);
    });

    it("rejects maxCohortSize > 20", () => {
      const result = createProgramSchema.safeParse({ ...validProgramInput, maxCohortSize: 21 });
      expect(result.success).toBe(false);
    });

    it("rejects maxCohortSize < recommendedCohortSize", () => {
      const result = createProgramSchema.safeParse({ ...validProgramInput, maxCohortSize: 2, recommendedCohortSize: 5 });
      expect(result.success).toBe(false);
    });

    it("rejects empty learningOutcomes", () => {
      const result = createProgramSchema.safeParse({ ...validProgramInput, learningOutcomes: [] });
      expect(result.success).toBe(false);
    });

    it("accepts recommendedCohortSize default of 3", () => {
      const { recommendedCohortSize, ...withoutRecommended } = validProgramInput;
      const result = createProgramSchema.safeParse(withoutRecommended);
      expect(result.success).toBe(true);
    });

    it("coerces numeric form values submitted as strings", () => {
      // Regression: ISSUE-007 - browser program forms submit numeric inputs as strings.
      // Found by /qa on 2026-06-28.
      // Report: .gstack/qa-reports/qa-report-localhost-2026-06-28.md
      const result = createProgramSchema.safeParse({
        ...validProgramInput,
        sessionsCount: "2",
        recommendedCohortSize: "3",
        maxCohortSize: "6",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.sessionsCount).toBe(2);
        expect(result.data.maxCohortSize).toBe(6);
      }
    });
  });

  describe("updateProgramSchema validation", () => {
    it("accepts valid input with optional status", () => {
      const result = updateProgramSchema.safeParse({ ...validProgramInput, status: "PUBLISHED" });
      expect(result.success).toBe(true);
    });

    it("accepts valid input without status", () => {
      const result = updateProgramSchema.safeParse(validProgramInput);
      expect(result.success).toBe(true);
    });

    it("rejects publishing when a required field was cleared", () => {
      // Regression: ISSUE-008 - publish must validate current edit form fields.
      // Found by /qa on 2026-06-28.
      // Report: .gstack/qa-reports/qa-report-localhost-2026-06-28.md
      const result = updateProgramSchema.safeParse({
        ...validProgramInput,
        targetAudience: "",
        status: "PUBLISHED",
      });

      expect(result.success).toBe(false);
    });
  });
});
