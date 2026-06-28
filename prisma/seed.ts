import { CohortStatus, Difficulty, Domain, PrismaClient, ProgramStatus, Role } from "@prisma/client";
import { DEFAULT_DEV_PASSWORD, hashPassword } from "../src/lib/auth/passwords";

const prisma = new PrismaClient();

const ids = {
  admin: "dev-admin-1",
  coachA: "dev-coach-1",
  coachB: "dev-coach-2",
  studentA: "dev-student-1",
  studentB: "dev-student-2",
  studentC: "dev-student-3",
  programA: "dev-program-product",
  programB: "dev-program-data",
  programC: "dev-program-cloud",
  cohortA: "dev-cohort-product-july",
  cohortB: "dev-cohort-data-august",
  explorationA: "dev-exploration-product",
  explorationB: "dev-exploration-data"
};

export function buildSeedData(passwordHash: string) {
  const users = [
    {
      id: ids.admin,
      email: "admin@nebula.dev",
      passwordHash,
      name: "Avery Admin",
      role: Role.ADMIN
    },
    {
      id: ids.coachA,
      email: "coach.product@nebula.dev",
      passwordHash,
      name: "Priya Coach",
      role: Role.COACH
    },
    {
      id: ids.coachB,
      email: "coach.data@nebula.dev",
      passwordHash,
      name: "Mateo Coach",
      role: Role.COACH
    },
    {
      id: ids.studentA,
      email: "student.one@nebula.dev",
      passwordHash,
      name: "Jordan Student",
      role: Role.STUDENT
    },
    {
      id: ids.studentB,
      email: "student.two@nebula.dev",
      passwordHash,
      name: "Sam Student",
      role: Role.STUDENT
    },
    {
      id: ids.studentC,
      email: "student.three@nebula.dev",
      passwordHash,
      name: "Riley Student",
      role: Role.STUDENT
    }
  ];

  const programs = [
    {
      id: ids.programA,
      title: "Product Discovery Sprint",
      description: "Practice framing user problems and shaping product bets.",
      domain: Domain.PRODUCT,
      targetAudience: "Early-career product managers",
      difficulty: Difficulty.BEGINNER,
      sessionsCount: 3,
      recommendedCohortSize: 3,
      maxCohortSize: 6,
      learningOutcomes: ["Interview users", "Map opportunities", "Pitch a solution"],
      status: ProgramStatus.PUBLISHED,
      coachId: ids.coachA
    },
    {
      id: ids.programB,
      title: "Data Storytelling Lab",
      description: "Turn messy analysis into clear stakeholder narratives.",
      domain: Domain.DATA,
      targetAudience: "Aspiring analysts",
      difficulty: Difficulty.INTERMEDIATE,
      sessionsCount: 2,
      recommendedCohortSize: 3,
      maxCohortSize: 5,
      learningOutcomes: ["Clean data", "Build charts", "Present insights"],
      status: ProgramStatus.PUBLISHED,
      coachId: ids.coachB
    },
    {
      id: ids.programC,
      title: "Cloud Operations Shadowing",
      description: "Explore incident response and operational readiness.",
      domain: Domain.SOFTWARE_ENGINEERING,
      targetAudience: "Junior platform engineers",
      difficulty: Difficulty.ADVANCED,
      sessionsCount: 4,
      recommendedCohortSize: 3,
      maxCohortSize: 4,
      learningOutcomes: ["Respond to alerts", "Write runbooks", "Triage incidents"],
      status: ProgramStatus.DRAFT,
      coachId: ids.coachA
    }
  ];

  const cohorts = [
    {
      id: ids.cohortA,
      programId: ids.programA,
      startDate: new Date("2026-07-06T09:00:00.000Z"),
      endDate: new Date("2026-07-20T17:00:00.000Z"),
      maxParticipants: 3,
      status: CohortStatus.OPEN
    },
    {
      id: ids.cohortB,
      programId: ids.programB,
      startDate: new Date("2026-08-03T09:00:00.000Z"),
      endDate: new Date("2026-08-10T17:00:00.000Z"),
      maxParticipants: 4,
      status: CohortStatus.OPEN
    }
  ];

  const sessions = [
    {
      id: "dev-session-product-1",
      cohortId: ids.cohortA,
      title: "Problem Framing",
      description: "Define the customer and problem space.",
      dateTime: new Date("2026-07-06T14:00:00.000Z"),
      durationMinutes: 45,
      order: 1
    },
    {
      id: "dev-session-product-2",
      cohortId: ids.cohortA,
      title: "Opportunity Mapping",
      description: "Compare solution paths and tradeoffs.",
      dateTime: new Date("2026-07-13T14:00:00.000Z"),
      durationMinutes: 45,
      order: 2
    },
    {
      id: "dev-session-product-3",
      cohortId: ids.cohortA,
      title: "Pitch Review",
      description: "Practice presenting the final recommendation.",
      dateTime: new Date("2026-07-20T14:00:00.000Z"),
      durationMinutes: 45,
      order: 3
    },
    {
      id: "dev-session-data-1",
      cohortId: ids.cohortB,
      title: "Finding the Signal",
      description: "Identify the most important pattern in a dataset.",
      dateTime: new Date("2026-08-03T15:00:00.000Z"),
      durationMinutes: 45,
      order: 1
    },
    {
      id: "dev-session-data-2",
      cohortId: ids.cohortB,
      title: "Executive Narrative",
      description: "Convert analysis into a concise story.",
      dateTime: new Date("2026-08-10T15:00:00.000Z"),
      durationMinutes: 45,
      order: 2
    }
  ];

  const explorations = [
    {
      id: ids.explorationA,
      title: "Interview Snapshot",
      description: "Summarize one customer interview and its core insight.",
      dueDate: new Date("2026-07-12T23:59:00.000Z"),
      programId: ids.programA,
      sessionId: "dev-session-product-1"
    },
    {
      id: ids.explorationB,
      title: "Insight Memo",
      description: "Write a short memo about the most compelling data pattern.",
      dueDate: new Date("2026-08-09T23:59:00.000Z"),
      programId: ids.programB,
      sessionId: "dev-session-data-1"
    }
  ];

  const enrollments = [
    {
      id: "dev-enrollment-1",
      studentId: ids.studentA,
      cohortId: ids.cohortA
    },
    {
      id: "dev-enrollment-2",
      studentId: ids.studentB,
      cohortId: ids.cohortA
    },
    {
      id: "dev-enrollment-3",
      studentId: ids.studentC,
      cohortId: ids.cohortB
    }
  ];

  return { users, programs, cohorts, sessions, explorations, enrollments };
}

export async function seed() {
  const passwordHash = await hashPassword(DEFAULT_DEV_PASSWORD);
  const data = buildSeedData(passwordHash);

  for (const user of data.users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: user,
      create: user
    });
  }

  for (const program of data.programs) {
    await prisma.program.upsert({
      where: { id: program.id },
      update: program,
      create: program
    });
  }

  for (const cohort of data.cohorts) {
    await prisma.cohort.upsert({
      where: { id: cohort.id },
      update: cohort,
      create: cohort
    });
  }

  for (const session of data.sessions) {
    await prisma.session.upsert({
      where: {
        cohortId_order: {
          cohortId: session.cohortId,
          order: session.order
        }
      },
      update: session,
      create: session
    });
  }

  for (const exploration of data.explorations) {
    await prisma.exploration.upsert({
      where: { id: exploration.id },
      update: exploration,
      create: exploration
    });
  }

  for (const enrollment of data.enrollments) {
    await prisma.enrollment.upsert({
      where: {
        studentId_cohortId: {
          studentId: enrollment.studentId,
          cohortId: enrollment.cohortId
        }
      },
      update: enrollment,
      create: enrollment
    });
  }
}

if (require.main === module) {
  seed()
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (error) => {
      console.error(error);
      await prisma.$disconnect();
      process.exit(1);
    });
}
