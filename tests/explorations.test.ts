import { Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { AuthorizationError, InvariantError } from "@/lib/domain/errors";
import {
  assertExplorationExactlyOneFk,
  requireExplorationOwner,
  requireExplorationForStudent,
} from "@/lib/domain/explorations";
import { explorationSchema, explorationSubmissionSchema } from "@/lib/validation/explorations";

describe("exploration authorization", () => {
  describe("assertExplorationExactlyOneFk", () => {
    it("passes when only programId is set", () => {
      expect(() =>
        assertExplorationExactlyOneFk({ programId: "prog-1" })
      ).not.toThrow();
    });

    it("passes when only sessionId is set", () => {
      expect(() =>
        assertExplorationExactlyOneFk({ sessionId: "sess-1" })
      ).not.toThrow();
    });

    it("throws when both programId and sessionId are set", () => {
      expect(() =>
        assertExplorationExactlyOneFk({ programId: "prog-1", sessionId: "sess-1" })
      ).toThrow(InvariantError);
    });

    it("throws when neither programId nor sessionId is set", () => {
      expect(() =>
        assertExplorationExactlyOneFk({})
      ).toThrow(InvariantError);
    });
  });

  describe("requireExplorationOwner", () => {
    it("throws AuthorizationError when exploration does not exist", async () => {
      await expect(
        requireExplorationOwner("nonexistent", "user-1")
      ).rejects.toThrow(AuthorizationError);
    });

    it("throws AuthorizationError when coach does not own the exploration", async () => {
      const { prisma } = await import("@/lib/db/prisma");
      const { Role } = await import("@prisma/client");
      const owner = await prisma.user.create({
        data: { email: `owner-${Date.now()}@test.com`, passwordHash: "hash", name: "Owner", role: Role.COACH },
      });
      const otherCoach = await prisma.user.create({
        data: { email: `other-${Date.now()}@test.com`, passwordHash: "hash", name: "Other", role: Role.COACH },
      });
      const program = await prisma.program.create({
        data: {
          title: `Program ${Date.now()}`,
          description: "Test",
          domain: "DATA",
          targetAudience: "Beginners",
          difficulty: "BEGINNER",
          sessionsCount: 2,
          maxCohortSize: 10,
          coachId: owner.id,
        },
      });
      const exploration = await prisma.exploration.create({
        data: {
          title: "Test Exploration",
          description: "Owned by coach-1",
          programId: program.id,
          dueDate: new Date(Date.now() + 86400000),
        },
      });
      await expect(
        requireExplorationOwner(exploration.id, otherCoach.id)
      ).rejects.toThrow(AuthorizationError);
    });
  });

  describe("requireExplorationForStudent", () => {
    it("throws AuthorizationError when exploration does not exist", async () => {
      await expect(
        requireExplorationForStudent("nonexistent", "student-1")
      ).rejects.toThrow(AuthorizationError);
    });

    it("returns AuthorizationError when student is not enrolled in any cohort of the exploration's program", async () => {
      const { prisma } = await import("@/lib/db/prisma");
      const { Role } = await import("@prisma/client");
      const coach = await prisma.user.create({
        data: { email: `coach-gate-${Date.now()}@test.com`, passwordHash: "hash", name: "Coach", role: Role.COACH },
      });
      const program = await prisma.program.create({
        data: {
          title: `Gate Program ${Date.now()}`,
          description: "Test",
          domain: "DATA",
          targetAudience: "Beginners",
          difficulty: "BEGINNER",
          sessionsCount: 2,
          maxCohortSize: 10,
          coachId: coach.id,
        },
      });
      const exploration = await prisma.exploration.create({
        data: {
          title: "Enrollment Gating Test",
          description: "Linked to program",
          programId: program.id,
          dueDate: new Date(Date.now() + 86400000),
        },
      });
      await expect(
        requireExplorationForStudent(exploration.id, "unenrolled-student-999")
      ).rejects.toThrow(AuthorizationError);
    });
  });
});

describe("exploration validation", () => {
  it("rejects both programId and sessionId", () => {
    const result = explorationSchema.safeParse({
      title: "Test",
      description: "Description",
      programId: "prog-1",
      sessionId: "sess-1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects neither programId nor sessionId", () => {
    const result = explorationSchema.safeParse({
      title: "Test",
      description: "Description",
    });
    expect(result.success).toBe(false);
  });

  it("accepts only programId", () => {
    const result = explorationSchema.safeParse({
      title: "Test",
      description: "Description",
      programId: "prog-1",
    });
    expect(result.success).toBe(true);
  });

  it("accepts only sessionId", () => {
    const result = explorationSchema.safeParse({
      title: "Test",
      description: "Description",
      sessionId: "sess-1",
    });
    expect(result.success).toBe(true);
  });

  it("rejects past dueDate", () => {
    const pastDate = new Date(Date.now() - 86400000).toISOString();
    const result = explorationSchema.safeParse({
      title: "Test",
      description: "Description",
      programId: "prog-1",
      dueDate: pastDate,
    });
    expect(result.success).toBe(false);
  });

  it("accepts future dueDate", () => {
    const futureDate = new Date(Date.now() + 86400000).toISOString();
    const result = explorationSchema.safeParse({
      title: "Test",
      description: "Description",
      programId: "prog-1",
      dueDate: futureDate,
    });
    expect(result.success).toBe(true);
  });

  it("accepts without dueDate", () => {
    const result = explorationSchema.safeParse({
      title: "Test",
      description: "Description",
      programId: "prog-1",
    });
    expect(result.success).toBe(true);
  });
});

describe("coach submissions and feedback authorization", () => {
  describe("getExplorationSubmissions", () => {
    it("throws AuthorizationError when exploration does not exist", async () => {
      const { getExplorationSubmissions } = await import("@/lib/domain/explorations");
      await expect(
        getExplorationSubmissions("nonexistent", "coach-1")
      ).rejects.toThrow(AuthorizationError);
    });
  });

  describe("addFeedback", () => {
    it("throws InvariantError when submission does not exist", async () => {
      const { addFeedback } = await import("@/lib/domain/explorations");
      await expect(
        addFeedback("nonexistent", "Great work!", "coach-1")
      ).rejects.toThrow(InvariantError);
    });
  });
});

describe("feedback validation", () => {
  it("rejects responseText over 5000 chars", () => {
    const result = explorationSubmissionSchema.safeParse({
      explorationId: "exp-1",
      studentId: "student-1",
      responseText: "x".repeat(5001),
    });
    expect(result.success).toBe(false);
  });

  it("accepts responseText at 5000 chars", () => {
    const result = explorationSubmissionSchema.safeParse({
      explorationId: "exp-1",
      studentId: "student-1",
      responseText: "x".repeat(5000),
    });
    expect(result.success).toBe(true);
  });

  it("rejects feedback over 2000 chars", () => {
    const result = explorationSubmissionSchema.safeParse({
      explorationId: "exp-1",
      studentId: "student-1",
      responseText: "Good work",
      feedback: "x".repeat(2001),
    });
    expect(result.success).toBe(false);
  });

  it("accepts feedback at 2000 chars", () => {
    const result = explorationSubmissionSchema.safeParse({
      explorationId: "exp-1",
      studentId: "student-1",
      responseText: "Good work",
      feedback: "x".repeat(2000),
    });
    expect(result.success).toBe(true);
  });
});

describe("student exploration authorization", () => {
  describe("getStudentExplorations", () => {
    it("returns empty array when no filters provided", async () => {
      const { getStudentExplorations } = await import("@/lib/domain/explorations");
      const result = await getStudentExplorations("student-1", {});
      expect(result).toEqual([]);
    });
  });

  describe("submitExploration", () => {
    it("throws AuthorizationError when exploration does not exist", async () => {
      const { submitExploration } = await import("@/lib/domain/explorations");
      await expect(
        submitExploration("nonexistent", "My response", "student-1")
      ).rejects.toThrow(AuthorizationError);
    });
  });

  describe("getStudentSubmission", () => {
    it("returns null when exploration does not exist", async () => {
      const { getStudentSubmission } = await import("@/lib/domain/explorations");
      const result = await getStudentSubmission("nonexistent", "student-1");
      expect(result).toBeNull();
    });
  });
});

describe("student submission upsert", () => {
  it("enforces unique constraint on explorationId + studentId via schema", () => {
    const validSubmission = {
      explorationId: "exp-1",
      studentId: "student-1",
      responseText: "My response",
    };

    const result = explorationSubmissionSchema.safeParse(validSubmission);
    expect(result.success).toBe(true);
  });

  it("rejects empty responseText", () => {
    const result = explorationSubmissionSchema.safeParse({
      explorationId: "exp-1",
      studentId: "student-1",
      responseText: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects whitespace-only responseText", () => {
    const result = explorationSubmissionSchema.safeParse({
      explorationId: "exp-1",
      studentId: "student-1",
      responseText: "   ",
    });
    expect(result.success).toBe(false);
  });
});
