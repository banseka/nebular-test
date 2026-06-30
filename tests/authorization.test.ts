import { Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { AuthorizationError, InvariantError } from "@/lib/domain/errors";
import {
  assertCanCreatePrivilegedAccount,
  createPublicSignupUser,
  roleForPublicSignup
} from "@/lib/domain/users";
import { requireRole } from "@/lib/auth/roles";
import { signupSchema, adminCreateUserSchema } from "@/lib/validation/users";
import { assertCoachRole } from "@/lib/domain/programs";
import { createCohort, updateSessions } from "@/lib/domain/cohorts";
import { assertCanEnroll } from "@/lib/domain/enrollments";
import { CohortStatus } from "@prisma/client";

describe("authorization rules", () => {
  describe("public signup", () => {
    it("forces public signup to STUDENT even when a privileged role is supplied", () => {
      expect(roleForPublicSignup()).toBe(Role.STUDENT);
      expect(createPublicSignupUser({ role: Role.ADMIN }).role).toBe(Role.STUDENT);
      expect(createPublicSignupUser({ role: Role.COACH }).role).toBe(Role.STUDENT);
    });
  });

  describe("privileged account creation", () => {
    it("allows only admins to create privileged accounts", () => {
      expect(() =>
        assertCanCreatePrivilegedAccount({ role: Role.ADMIN }, Role.COACH)
      ).not.toThrow();
      expect(() =>
        assertCanCreatePrivilegedAccount({ role: Role.STUDENT }, Role.COACH)
      ).toThrow(AuthorizationError);
      expect(() =>
        assertCanCreatePrivilegedAccount({ role: Role.COACH }, Role.ADMIN)
      ).toThrow(AuthorizationError);
    });
  });

  describe("requireRole helper", () => {
    it("passes when actor has an allowed role", () => {
      expect(() => requireRole({ role: Role.ADMIN }, [Role.ADMIN])).not.toThrow();
      expect(() => requireRole({ role: Role.COACH }, [Role.COACH])).not.toThrow();
      expect(() => requireRole({ role: Role.STUDENT }, [Role.STUDENT, Role.ADMIN])).not.toThrow();
    });

    it("throws when actor has a disallowed role", () => {
      expect(() => requireRole({ role: Role.STUDENT }, [Role.ADMIN])).toThrow(AuthorizationError);
      expect(() => requireRole({ role: Role.COACH }, [Role.STUDENT])).toThrow(AuthorizationError);
    });

    it("throws for null or undefined actor", () => {
      expect(() => requireRole(null, [Role.ADMIN])).toThrow(AuthorizationError);
      expect(() => requireRole(undefined, [Role.ADMIN])).toThrow(AuthorizationError);
    });
  });

  describe("coach role assertion", () => {
    it("passes for COACH role", () => {
      expect(() => assertCoachRole({ role: Role.COACH })).not.toThrow();
    });

    it("throws for STUDENT and ADMIN roles", () => {
      expect(() => assertCoachRole({ role: Role.STUDENT })).toThrow();
      expect(() => assertCoachRole({ role: Role.ADMIN })).toThrow();
    });
  });

  describe("cohort creation authorization", () => {
    it("allows only coaches to create cohorts", async () => {
      const input = {
        programId: "program-1",
        startDate: new Date("2026-07-06T00:00:00.000Z"),
        endDate: new Date("2026-07-20T00:00:00.000Z"),
        maxParticipants: 6,
      };

      await expect(
        createCohort({ id: "student-1", role: Role.STUDENT }, input),
      ).rejects.toThrow();
      await expect(
        createCohort({ id: "admin-1", role: Role.ADMIN }, input),
      ).rejects.toThrow();
    });
  });

  describe("cross-coach ownership — program", () => {
    it("rejects coach accessing another coach's program", async () => {
      const { requireProgramOwner } = await import("@/lib/domain/programs");
      await expect(
        requireProgramOwner("program-1", "other-coach-id"),
      ).rejects.toThrow(AuthorizationError);
    });
  });

  describe("cross-coach ownership — cohort", () => {
    it("rejects coach accessing another coach's cohort", async () => {
      const { requireCohortOwner } = await import("@/lib/domain/cohorts");
      await expect(
        requireCohortOwner("cohort-1", "other-coach-id"),
      ).rejects.toThrow(AuthorizationError);
    });
  });

  describe("cohort session update authorization", () => {
    it("allows only coaches to update cohort sessions", async () => {
      await expect(
        updateSessions({ id: "student-1", role: Role.STUDENT }, "cohort-1", []),
      ).rejects.toThrow();
      await expect(
        updateSessions({ id: "admin-1", role: Role.ADMIN }, "cohort-1", []),
      ).rejects.toThrow();
    });

    it("rejects coach updating another coach's sessions", async () => {
      await expect(
        updateSessions({ id: "other-coach-id", role: Role.COACH }, "cohort-1", []),
      ).rejects.toThrow(AuthorizationError);
    });
  });

  describe("student enrollment authorization", () => {
    it("allows only students to enroll in cohorts", () => {
      expect(() =>
        assertCanEnroll({
          student: { role: Role.STUDENT },
          cohort: { status: CohortStatus.OPEN, maxParticipants: 3 },
          existingEnrollmentCount: 0,
          alreadyEnrolled: false,
        }),
      ).not.toThrow();

      expect(() =>
        assertCanEnroll({
          student: { role: Role.COACH },
          cohort: { status: CohortStatus.OPEN, maxParticipants: 3 },
          existingEnrollmentCount: 0,
          alreadyEnrolled: false,
        }),
      ).toThrow(AuthorizationError);

      expect(() =>
        assertCanEnroll({
          student: { role: Role.ADMIN },
          cohort: { status: CohortStatus.OPEN, maxParticipants: 3 },
          existingEnrollmentCount: 0,
          alreadyEnrolled: false,
        }),
      ).toThrow(AuthorizationError);
    });

    it("keeps my-programs scoped to student role checks", () => {
      expect(() => requireRole({ role: Role.STUDENT }, [Role.STUDENT])).not.toThrow();
      expect(() => requireRole({ role: Role.COACH }, [Role.STUDENT])).toThrow(AuthorizationError);
      expect(() => requireRole({ role: Role.ADMIN }, [Role.STUDENT])).toThrow(AuthorizationError);
    });

    it("rejects duplicate student enrollment with the exact message", () => {
      expect(() =>
        assertCanEnroll({
          student: { role: Role.STUDENT },
          cohort: { status: CohortStatus.OPEN, maxParticipants: 3 },
          existingEnrollmentCount: 1,
          alreadyEnrolled: true,
        }),
      ).toThrow(new InvariantError("Already enrolled in this cohort"));
    });
  });
});

describe("validation schemas", () => {
  describe("signupSchema", () => {
    it("accepts valid input", () => {
      const result = signupSchema.safeParse({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      });
      expect(result.success).toBe(true);
    });

    it("rejects short passwords", () => {
      const result = signupSchema.safeParse({
        email: "test@example.com",
        password: "1234567",
        name: "Test User",
      });
      expect(result.success).toBe(false);
    });

    it("rejects long passwords", () => {
      const result = signupSchema.safeParse({
        email: "test@example.com",
        password: "x".repeat(129),
        name: "Test User",
      });
      expect(result.success).toBe(false);
    });

    it("rejects invalid email", () => {
      const result = signupSchema.safeParse({
        email: "not-an-email",
        password: "password123",
        name: "Test User",
      });
      expect(result.success).toBe(false);
    });

    it("allows optional role field without affecting success", () => {
      const result = signupSchema.safeParse({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
        role: Role.ADMIN,
      });
      expect(result.success).toBe(true);
    });
  });

  describe("adminCreateUserSchema", () => {
    it("accepts valid input with default role", () => {
      const result = adminCreateUserSchema.safeParse({
        email: "coach@example.com",
        password: "password123",
        name: "New Coach",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.createAsAdmin).toBe(false);
      }
    });

    it("accepts createAsAdmin flag", () => {
      const result = adminCreateUserSchema.safeParse({
        email: "admin@example.com",
        password: "password123",
        name: "New Admin",
        createAsAdmin: true,
      });
      expect(result.success).toBe(true);
    });

    it("rejects short passwords", () => {
      const result = adminCreateUserSchema.safeParse({
        email: "coach@example.com",
        password: "1234567",
        name: "New Coach",
      });
      expect(result.success).toBe(false);
    });

    it("rejects missing name", () => {
      const result = adminCreateUserSchema.safeParse({
        email: "coach@example.com",
        password: "password123",
        name: "",
      });
      expect(result.success).toBe(false);
    });
  });
});
