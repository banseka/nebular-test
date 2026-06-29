import { Difficulty, Domain, ProgramStatus } from "@prisma/client";
import { prisma } from "../../src/lib/db/prisma";
import { createCohort, updateSessions } from "../../src/lib/domain/cohorts";

type CaseResult = {
  item: number;
  status: "PASS" | "FAIL" | "NOT TESTED";
  errorMessage: string;
  evidence: string;
};

const results: CaseResult[] = [];

async function main() {
  const prerequisite = await confirmPrerequisite();
  console.log(`PREREQUISITE ${JSON.stringify(prerequisite)}`);

  const coachA = await prisma.user.findUniqueOrThrow({ where: { email: "coach.product@nebula.dev" } });
  const coachB = await prisma.user.findUniqueOrThrow({ where: { email: "coach.data@nebula.dev" } });

  const program = await prisma.program.create({
    data: {
      title: `QA Session Update Invariants ${Date.now()}`,
      description: "Focused QA program for post-creation session invariant checks",
      domain: Domain.PRODUCT,
      targetAudience: "QA testers",
      difficulty: Difficulty.BEGINNER,
      sessionsCount: 3,
      recommendedCohortSize: 3,
      maxCohortSize: 10,
      learningOutcomes: ["Validate session update invariants"],
      status: ProgramStatus.PUBLISHED,
      coachId: coachA.id,
    },
  });

  const cohort = await createCohort(
    { id: coachA.id, role: coachA.role },
    {
      programId: program.id,
      startDate: new Date("2027-07-01T00:00:00.000Z"),
      endDate: new Date("2027-07-10T00:00:00.000Z"),
      maxParticipants: 6,
    },
  );

  const baseline = await getCohortSnapshot(cohort.id);
  console.log(`BASELINE ${JSON.stringify({
    programId: program.id,
    cohortId: cohort.id,
    startDate: baseline.startDate,
    endDate: baseline.endDate,
    sessions: baseline.sessions.map((session) => ({
      id: session.id,
      dateTime: session.dateTime,
      order: session.order,
      title: session.title,
    })),
  })}`);

  await item1DateBefore(coachA, cohort.id);
  await item2DateAfter(coachA, cohort.id);
  await item3DuplicateOrder(coachA, cohort.id);
  await item4GapOrder(coachA, cohort.id);
  await item5CountChanged(coachA, cohort.id);
  await item6Ownership(coachB, cohort.id);

  console.log("RESULTS_JSON_START");
  console.log(JSON.stringify(results, null, 2));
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

async function item1DateBefore(actor: { id: string; role: any }, cohortId: string) {
  const before = await getCohortSnapshot(cohortId);
  const payload = before.sessions.map((session, index) => ({
    ...session,
    dateTime: index === 0 ? new Date("2027-06-30T10:00:00.000Z") : new Date(session.dateTime),
  }));
  await runRejectedCase(1, actor, cohortId, payload, before);
}

async function item2DateAfter(actor: { id: string; role: any }, cohortId: string) {
  const before = await getCohortSnapshot(cohortId);
  const payload = before.sessions.map((session, index) => ({
    ...session,
    dateTime: index === 1 ? new Date("2027-07-11T10:00:00.000Z") : new Date(session.dateTime),
  }));
  await runRejectedCase(2, actor, cohortId, payload, before);
}

async function item3DuplicateOrder(actor: { id: string; role: any }, cohortId: string) {
  const before = await getCohortSnapshot(cohortId);
  const payload = before.sessions.map((session, index) => ({
    ...session,
    dateTime: new Date(session.dateTime),
    order: index === 1 ? 1 : session.order,
  }));
  await runRejectedCase(3, actor, cohortId, payload, before);
}

async function item4GapOrder(actor: { id: string; role: any }, cohortId: string) {
  const before = await getCohortSnapshot(cohortId);
  const payload = before.sessions.map((session, index) => ({
    ...session,
    dateTime: new Date(session.dateTime),
    order: index === 2 ? 4 : session.order,
  }));
  await runRejectedCase(4, actor, cohortId, payload, before);
}

async function item5CountChanged(actor: { id: string; role: any }, cohortId: string) {
  const before = await getCohortSnapshot(cohortId);
  const removedPayload = before.sessions.slice(0, 2).map((session) => ({
    ...session,
    dateTime: new Date(session.dateTime),
  }));
  const removedError = await captureError(() => updateSessions(actor, cohortId, removedPayload));
  const afterRemoved = await getCohortSnapshot(cohortId);

  const addedPayload = [
    ...before.sessions.map((session) => ({
      ...session,
      dateTime: new Date(session.dateTime),
    })),
    {
      id: "client-added-session",
      title: "Client Added Session",
      description: "",
      dateTime: new Date("2027-07-05T10:00:00.000Z"),
      durationMinutes: 45,
      order: 4,
    },
  ];
  const addedError = await captureError(() => updateSessions(actor, cohortId, addedPayload));
  const afterAdded = await getCohortSnapshot(cohortId);

  const unchanged = snapshotsEqual(before, afterRemoved) && snapshotsEqual(before, afterAdded);
  const passed =
    removedError === "cohort session count must match program sessionsCount" &&
    addedError === "cohort session count must match program sessionsCount" &&
    unchanged;

  push(
    5,
    passed ? "PASS" : "FAIL",
    `removeError=${JSON.stringify(removedError)}; addError=${JSON.stringify(addedError)}`,
    `Direct updateSessions calls with 2 and 4 sessions were possible to attempt but rejected. Before count=${before.sessions.length}; afterRemove count=${afterRemoved.sessions.length}; afterAdd count=${afterAdded.sessions.length}; unchanged=${unchanged}`,
  );
}

async function item6Ownership(actor: { id: string; role: any }, cohortId: string) {
  const before = await getCohortSnapshot(cohortId);
  const payload = before.sessions.map((session, index) => ({
    ...session,
    title: index === 0 ? "Coach B Tamper" : session.title,
    dateTime: new Date(session.dateTime),
  }));
  await runRejectedCase(6, actor, cohortId, payload, before);
}

async function runRejectedCase(
  item: number,
  actor: { id: string; role: any },
  cohortId: string,
  payload: Array<{
    id: string;
    title: string;
    description: string;
    dateTime: Date;
    durationMinutes: number;
    order: number;
  }>,
  before: Awaited<ReturnType<typeof getCohortSnapshot>>,
) {
  const error = await captureError(() => updateSessions(actor, cohortId, payload));
  const after = await getCohortSnapshot(cohortId);
  const unchanged = snapshotsEqual(before, after);
  const passed = error !== "" && unchanged;
  push(
    item,
    passed ? "PASS" : "FAIL",
    JSON.stringify(error),
    `error=${JSON.stringify(error)}; unchanged=${unchanged}; before=${compactSnapshot(before)}; after=${compactSnapshot(after)}`,
  );
}

async function getCohortSnapshot(cohortId: string) {
  const cohort = await prisma.cohort.findUniqueOrThrow({
    where: { id: cohortId },
    include: {
      sessions: { orderBy: { order: "asc" } },
    },
  });
  return {
    id: cohort.id,
    startDate: cohort.startDate.toISOString(),
    endDate: cohort.endDate.toISOString(),
    sessions: cohort.sessions.map((session) => ({
      id: session.id,
      title: session.title,
      description: session.description,
      dateTime: session.dateTime.toISOString(),
      durationMinutes: session.durationMinutes,
      order: session.order,
    })),
  };
}

function snapshotsEqual(
  left: Awaited<ReturnType<typeof getCohortSnapshot>>,
  right: Awaited<ReturnType<typeof getCohortSnapshot>>,
) {
  return JSON.stringify(left.sessions) === JSON.stringify(right.sessions);
}

function compactSnapshot(snapshot: Awaited<ReturnType<typeof getCohortSnapshot>>) {
  return JSON.stringify(
    snapshot.sessions.map((session) => ({
      id: session.id,
      dateTime: session.dateTime,
      order: session.order,
      title: session.title,
    })),
  );
}

async function captureError(fn: () => Promise<unknown>) {
  try {
    await fn();
    return "";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

function push(item: number, status: CaseResult["status"], errorMessage: string, evidence: string) {
  const result = { item, status, errorMessage, evidence };
  results.push(result);
  console.log(`${item}. ${status} - error=${errorMessage}; ${evidence}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
