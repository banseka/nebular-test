import { CohortStatus, ProgramStatus, Role } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { buildSeedData } from "../prisma/seed";

const seedData = buildSeedData("$2a$10$abcdefghijklmnopqrstuv");

describe("seed data", () => {
  it("contains the required user count and role distribution", () => {
    expect(seedData.users).toHaveLength(6);
    expect(seedData.users.filter((user) => user.role === Role.ADMIN)).toHaveLength(1);
    expect(seedData.users.filter((user) => user.role === Role.COACH)).toHaveLength(2);
    expect(seedData.users.filter((user) => user.role === Role.STUDENT)).toHaveLength(3);
    expect(new Set(seedData.users.map((user) => user.email)).size).toBe(6);
  });

  it("contains programs across both coaches with draft and published states", () => {
    expect(seedData.programs.length).toBeGreaterThanOrEqual(3);
    expect(new Set(seedData.programs.map((program) => program.coachId)).size).toBe(2);
    expect(seedData.programs.some((program) => program.status === ProgramStatus.DRAFT)).toBe(true);
    expect(seedData.programs.some((program) => program.status === ProgramStatus.PUBLISHED)).toBe(true);
  });

  it("contains valid cohorts and sessions", () => {
    for (const cohort of seedData.cohorts) {
      expect(cohort.maxParticipants).toBeGreaterThanOrEqual(1);
      expect(cohort.maxParticipants).toBeLessThanOrEqual(20);
      expect(cohort.status).toBe(CohortStatus.OPEN);
      expect(cohort.endDate.getTime()).toBeGreaterThan(cohort.startDate.getTime());

      const program = seedData.programs.find((item) => item.id === cohort.programId);
      expect(program).toBeDefined();
      if (!program) {
        throw new Error(`Missing program for cohort ${cohort.id}`);
      }
      const sessions = seedData.sessions.filter((session) => session.cohortId === cohort.id);
      expect(sessions).toHaveLength(program.sessionsCount);
      for (const session of sessions) {
        expect(session.dateTime.getTime()).toBeGreaterThanOrEqual(cohort.startDate.getTime());
        expect(session.dateTime.getTime()).toBeLessThanOrEqual(cohort.endDate.getTime());
      }
    }
  });

  it("contains two to three valid enrollments without overfilling cohorts", () => {
    expect(seedData.enrollments.length).toBeGreaterThanOrEqual(2);
    expect(seedData.enrollments.length).toBeLessThanOrEqual(3);

    const pairs = new Set(
      seedData.enrollments.map((enrollment) => `${enrollment.studentId}:${enrollment.cohortId}`)
    );
    expect(pairs.size).toBe(seedData.enrollments.length);

    for (const cohort of seedData.cohorts) {
      const count = seedData.enrollments.filter(
        (enrollment) => enrollment.cohortId === cohort.id
      ).length;
      expect(count).toBeLessThanOrEqual(cohort.maxParticipants);
    }
  });
});
