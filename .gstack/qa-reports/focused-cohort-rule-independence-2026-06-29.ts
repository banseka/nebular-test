import { Difficulty, Domain, ProgramStatus } from "@prisma/client";
import { prisma } from "../../src/lib/db/prisma";
import { createCohort } from "../../src/lib/domain/cohorts";

type CaseResult = {
  caseNumber: number;
  status: "PASS" | "FAIL";
  errorMessage: string;
  cohortCountBefore: number;
  cohortCountAfter: number;
  sessionCountBefore: number;
  sessionCountAfter: number;
};

async function main() {
  const prerequisite = await confirmPrerequisite();
  console.log(`PREREQUISITE ${JSON.stringify(prerequisite)}`);

  const coachA = await prisma.user.findUniqueOrThrow({
    where: { email: "coach.product@nebula.dev" },
  });

  const program = await prisma.program.create({
    data: {
      title: `QA Rule Independence ${Date.now()}`,
      description: "Focused QA program for cohort rule independence",
      domain: Domain.PRODUCT,
      targetAudience: "QA testers",
      difficulty: Difficulty.BEGINNER,
      sessionsCount: 3,
      recommendedCohortSize: 3,
      maxCohortSize: 10,
      learningOutcomes: ["Validate rule-specific errors"],
      status: ProgramStatus.PUBLISHED,
      coachId: coachA.id,
    },
  });

  console.log(`PROGRAM ${JSON.stringify({ id: program.id, sessionsCount: program.sessionsCount })}`);

  const cases: CaseResult[] = [];

  cases.push(await runCase(1, program.id, coachA, [
    session("one", "2027-06-02T10:00:00.000Z", 1),
    session("two", "2027-06-03T10:00:00.000Z", 2),
  ]));

  cases.push(await runCase(2, program.id, coachA, [
    session("one", "2027-05-31T10:00:00.000Z", 1),
    session("two", "2027-06-03T10:00:00.000Z", 2),
    session("three", "2027-06-04T10:00:00.000Z", 3),
  ]));

  cases.push(await runCase(3, program.id, coachA, [
    session("one", "2027-06-02T10:00:00.000Z", 1),
    session("two", "2027-06-03T10:00:00.000Z", 1),
    session("three", "2027-06-04T10:00:00.000Z", 3),
  ]));

  const uniqueMessages = Array.from(new Set(cases.map((item) => item.errorMessage)));
  console.log("RESULTS_JSON_START");
  console.log(JSON.stringify({ programId: program.id, cases, uniqueMessages }, null, 2));
  console.log("RESULTS_JSON_END");
}

async function confirmPrerequisite() {
  const [admins, coaches, students, programs, cohorts, sessions] = await Promise.all([
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.user.count({ where: { role: "COACH" } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.program.count(),
    prisma.cohort.count(),
    prisma.session.count(),
  ]);

  if (admins < 1 || coaches < 2 || students < 3 || programs < 1 || cohorts < 1 || sessions < 1) {
    throw new Error(
      `Database prerequisite failed: admins=${admins}, coaches=${coaches}, students=${students}, programs=${programs}, cohorts=${cohorts}, sessions=${sessions}`,
    );
  }

  return { admins, coaches, students, programs, cohorts, sessions };
}

async function runCase(
  caseNumber: number,
  programId: string,
  coach: { id: string; role: any },
  sessions: Array<{
    id: string;
    title: string;
    description: string;
    dateTime: Date;
    durationMinutes: number;
    order: number;
  }>,
): Promise<CaseResult> {
  const before = await countsForProgram(programId);
  const errorMessage = await captureErrorMessage(() =>
    createCohort(coach, {
      programId,
      startDate: new Date("2027-06-01T00:00:00.000Z"),
      endDate: new Date("2027-06-10T00:00:00.000Z"),
      maxParticipants: 6,
      sessions,
    } as any),
  );
  const after = await countsForProgram(programId);

  const status =
    errorMessage !== "" &&
    before.cohorts === after.cohorts &&
    before.sessions === after.sessions
      ? "PASS"
      : "FAIL";

  console.log(
    `CASE ${caseNumber}: status=${status}; error=${JSON.stringify(errorMessage)}; cohorts ${before.cohorts}->${after.cohorts}; sessions ${before.sessions}->${after.sessions}`,
  );

  return {
    caseNumber,
    status,
    errorMessage,
    cohortCountBefore: before.cohorts,
    cohortCountAfter: after.cohorts,
    sessionCountBefore: before.sessions,
    sessionCountAfter: after.sessions,
  };
}

async function countsForProgram(programId: string) {
  const cohorts = await prisma.cohort.count({ where: { programId } });
  const sessions = await prisma.session.count({
    where: { cohort: { programId } },
  });
  return { cohorts, sessions };
}

function session(title: string, dateTime: string, order: number) {
  return {
    id: `client-${title}`,
    title,
    description: "",
    dateTime: new Date(dateTime),
    durationMinutes: 45,
    order,
  };
}

async function captureErrorMessage(fn: () => Promise<unknown>) {
  try {
    await fn();
    return "";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
