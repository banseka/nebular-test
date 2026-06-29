import { CohortStatus, Prisma, ProgramStatus, Role } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock, txMock } = vi.hoisted(() => {
  const tx = {
    cohort: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    enrollment: {
      create: vi.fn(),
      count: vi.fn(),
    },
  };

  return {
    txMock: tx,
    prismaMock: {
      $transaction: vi.fn((callback: (transaction: typeof tx) => unknown) => callback(tx)),
    },
  };
});

vi.mock("@/lib/db/prisma", () => ({
  prisma: prismaMock,
}));

import {
  ALREADY_ENROLLED_ERROR,
  COHORT_FULL_ERROR,
  COHORT_NOT_OPEN_ERROR,
  enrollStudentInCohort,
} from "@/lib/domain/enrollments";

const student = { id: "student-1", role: Role.STUDENT };

function openCohort(overrides: Partial<{
  id: string;
  status: CohortStatus;
  maxParticipants: number;
  enrollmentCount: number;
  programStatus: ProgramStatus;
}> = {}) {
  return {
    id: overrides.id ?? "cohort-1",
    status: overrides.status ?? CohortStatus.OPEN,
    maxParticipants: overrides.maxParticipants ?? 3,
    program: { status: overrides.programStatus ?? ProgramStatus.PUBLISHED },
    _count: { enrollments: overrides.enrollmentCount ?? 0 },
  };
}

describe("enrollStudentInCohort", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.$transaction.mockImplementation((callback) => callback(txMock));
    txMock.cohort.findUnique.mockResolvedValue(openCohort());
    txMock.enrollment.create.mockResolvedValue({ id: "enrollment-1" });
    txMock.enrollment.count.mockResolvedValue(1);
    txMock.cohort.update.mockResolvedValue({ id: "cohort-1", status: CohortStatus.FULL });
  });

  it("creates an enrollment for a student in an open published cohort", async () => {
    await expect(
      enrollStudentInCohort(student, { cohortId: "cohort-1" }),
    ).resolves.toEqual({
      enrollmentId: "enrollment-1",
      cohortStatus: CohortStatus.OPEN,
    });

    expect(txMock.enrollment.create).toHaveBeenCalledWith({
      data: {
        studentId: "student-1",
        cohortId: "cohort-1",
      },
      select: { id: true },
    });
    expect(txMock.cohort.update).not.toHaveBeenCalled();
  });

  it("rejects a full cohort with the exact error and creates no row", async () => {
    txMock.cohort.findUnique.mockResolvedValue(openCohort({
      enrollmentCount: 3,
      maxParticipants: 3,
    }));

    await expect(
      enrollStudentInCohort(student, { cohortId: "cohort-1" }),
    ).rejects.toThrow(COHORT_FULL_ERROR);
    expect(txMock.enrollment.create).not.toHaveBeenCalled();
  });

  it("maps duplicate unique constraint failures to the exact duplicate error", async () => {
    txMock.enrollment.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
        code: "P2002",
        clientVersion: "test",
      }),
    );

    await expect(
      enrollStudentInCohort(student, { cohortId: "cohort-1" }),
    ).rejects.toThrow(ALREADY_ENROLLED_ERROR);
  });

  it("updates cohort status to FULL in the same transaction when the final seat is filled", async () => {
    txMock.cohort.findUnique.mockResolvedValue(openCohort({
      enrollmentCount: 2,
      maxParticipants: 3,
    }));
    txMock.enrollment.count.mockResolvedValue(3);

    await expect(
      enrollStudentInCohort(student, { cohortId: "cohort-1" }),
    ).resolves.toEqual({
      enrollmentId: "enrollment-1",
      cohortStatus: CohortStatus.FULL,
    });

    expect(txMock.cohort.update).toHaveBeenCalledWith({
      where: { id: "cohort-1" },
      data: { status: CohortStatus.FULL },
    });
  });

  it("rejects closed cohorts and creates no row", async () => {
    txMock.cohort.findUnique.mockResolvedValue(openCohort({
      status: CohortStatus.CLOSED,
    }));

    await expect(
      enrollStudentInCohort(student, { cohortId: "cohort-1" }),
    ).rejects.toThrow(COHORT_NOT_OPEN_ERROR);
    expect(txMock.enrollment.create).not.toHaveBeenCalled();
  });

  it("rejects non-student actors before persistence", async () => {
    await expect(
      enrollStudentInCohort({ id: "coach-1", role: Role.COACH }, { cohortId: "cohort-1" }),
    ).rejects.toThrow("Only students can enroll in cohorts");

    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });
});
