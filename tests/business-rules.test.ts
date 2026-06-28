import { CohortStatus, Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { statusAfterEnrollment } from "@/lib/domain/cohorts";
import { assertCanEnroll } from "@/lib/domain/enrollments";
import { InvariantError } from "@/lib/domain/errors";
import { assertProgramSizing } from "@/lib/domain/programs";
import { assertCohortSessions } from "@/lib/domain/cohorts";
import { createProgramSchema, updateProgramSchema } from "@/lib/validation/programs";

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
