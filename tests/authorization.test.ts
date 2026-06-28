import { Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { AuthorizationError } from "@/lib/domain/errors";
import {
  assertCanCreatePrivilegedAccount,
  createPublicSignupUser,
  roleForPublicSignup
} from "@/lib/domain/users";
import { requireRole } from "@/lib/auth/roles";
import { signupSchema, adminCreateUserSchema } from "@/lib/validation/users";
import { assertCoachRole } from "@/lib/domain/programs";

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
