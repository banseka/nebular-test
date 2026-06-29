import { CohortStatus, Difficulty, Domain, ProgramStatus } from "@prisma/client";
import { prisma } from "../../src/lib/db/prisma";
import {
  autoScheduleSessions,
  createCohort,
  updateSessions,
} from "../../src/lib/domain/cohorts";

type Result = {
  item: number;
  status: "PASS" | "FAIL" | "NOT TESTED";
  evidence: string;
};

const results: Result[] = [];
const runId = Date.now();
const coachAPrefix = `QA Cohort Focus ${runId}`;

async function main() {
  const prerequisite = await confirmPrerequisite();
  console.log(`PREREQUISITE: ${JSON.stringify(prerequisite)}`);

  const coachA = await prisma.user.findUniqueOrThrow({ where: { email: "coach.product@nebula.dev" } });
  const coachB = await prisma.user.findUniqueOrThrow({ where: { email: "coach.data@nebula.dev" } });

  await httpSigninAndPageCheck();

  const draftProgram = await createQaProgram(coachA.id, `${coachAPrefix} Draft`, ProgramStatus.DRAFT, 3);
  const publishedProgram = await createQaProgram(coachA.id, `${coachAPrefix} Published`, ProgramStatus.PUBLISHED, 3);

  await item1DraftRejected(coachA, draftProgram.id);
  await item2EndBeforeStart(coachA, publishedProgram.id);
  await item3MaxParticipantsBounds(coachA, publishedProgram.id);
  await item4TamperedSessionCountIgnored(coachA, publishedProgram.id);
  await item5TamperedOutOfRangeSessionIgnored(coachA, publishedProgram.id);
  await item6TamperedDuplicateOrderIgnored(coachA, publishedProgram.id);
  const valid = await item7ValidCohort(coachA, publishedProgram.id, 3);
  await item8AutoScheduleAndManualEdit(coachA);
  await item9CoachBCannotCreateOnCoachAProgram(coachB, publishedProgram.id);
  await item10CoachBCannotEditCoachASession(coachB, valid.cohortId, valid.sessionId);
  await item11ProgramSessionsCountChange(coachA);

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

async function httpSigninAndPageCheck() {
  const cookies = await login("coach.product@nebula.dev", "NebulaDev123!");
  const response = await fetch("http://localhost:3000/coach/programs", {
    headers: { cookie: cookies },
  });
  const text = await response.text();
  if (response.status !== 200 || !text.includes("My Programs")) {
    throw new Error(`Coach A HTTP page check failed: status=${response.status}`);
  }
  console.log("HTTP: Coach A signed in and loaded /coach/programs with status 200");
}

async function login(email: string, password: string) {
  const csrf = await fetch("http://localhost:3000/api/auth/csrf");
  const baseCookie = mergeCookies("", csrf.headers);
  const bodyJson = (await csrf.json()) as { csrfToken: string };
  const body = new URLSearchParams({
    csrfToken: bodyJson.csrfToken,
    email,
    password,
    callbackUrl: "http://localhost:3000/coach/programs",
    redirect: "false",
  });
  const response = await fetch("http://localhost:3000/api/auth/callback/credentials", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      cookie: baseCookie,
    },
    body,
    redirect: "manual",
  });
  const cookies = mergeCookies(baseCookie, response.headers);
  if (!cookies.includes("next-auth.session-token")) {
    throw new Error(`Login failed for ${email}`);
  }
  return cookies;
}

function mergeCookies(existing: string, headers: Headers) {
  const map = new Map<string, string>();
  for (const cookie of existing.split(";")) {
    const trimmed = cookie.trim();
    if (!trimmed) continue;
    map.set(trimmed.split("=")[0], trimmed);
  }
  const setCookies = headers.getSetCookie?.() ?? [];
  for (const cookie of setCookies) {
    const pair = cookie.split(";")[0];
    map.set(pair.split("=")[0], pair);
  }
  return Array.from(map.values()).join("; ");
}

async function createQaProgram(coachId: string, title: string, status: ProgramStatus, sessionsCount: number) {
  return prisma.program.create({
    data: {
      title,
      description: `${title} description`,
      domain: Domain.PRODUCT,
      targetAudience: "QA testers",
      difficulty: Difficulty.BEGINNER,
      sessionsCount,
      recommendedCohortSize: 3,
      maxCohortSize: 10,
      learningOutcomes: ["QA outcome"],
      status,
      coachId,
    },
  });
}

async function item1DraftRejected(coach: { id: string; role: any }, programId: string) {
  const before = await prisma.cohort.count({ where: { programId } });
  const rejection = await captureReject(() => createCohort(coach, validInput(programId)));
  const after = await prisma.cohort.count({ where: { programId } });
  push(1, rejection && after === before ? "PASS" : "FAIL", `error="${rejection}", cohortCount ${before}->${after} for DRAFT program ${programId}`);
}

async function item2EndBeforeStart(coach: { id: string; role: any }, programId: string) {
  const before = await prisma.cohort.count({ where: { programId } });
  const rejection = await captureReject(() =>
    createCohort(coach, {
      programId,
      startDate: new Date("2026-10-10T00:00:00.000Z"),
      endDate: new Date("2026-10-01T00:00:00.000Z"),
      maxParticipants: 6,
    }),
  );
  const after = await prisma.cohort.count({ where: { programId } });
  push(2, rejection && after === before ? "PASS" : "FAIL", `error="${rejection}", cohortCount ${before}->${after}`);
}

async function item3MaxParticipantsBounds(coach: { id: string; role: any }, programId: string) {
  const before = await prisma.cohort.count({ where: { programId } });
  const zero = await captureReject(() => createCohort(coach, { ...validInput(programId), maxParticipants: 0 }));
  const twentyOne = await captureReject(() => createCohort(coach, { ...validInput(programId), maxParticipants: 21 }));
  const after = await prisma.cohort.count({ where: { programId } });
  push(3, zero && twentyOne && after === before ? "PASS" : "FAIL", `max=0 error="${zero}", max=21 error="${twentyOne}", cohortCount ${before}->${after}`);
}

async function item4TamperedSessionCountIgnored(coach: { id: string; role: any }, programId: string) {
  const before = await prisma.cohort.count({ where: { programId } });
  const rejection = await captureReject(() => createCohort(coach, {
    ...validInput(programId, "2026-11-01", "2026-11-15"),
    sessions: [{ order: 1 }, { order: 2 }],
  } as any));
  const after = await prisma.cohort.count({ where: { programId } });
  push(
    4,
    rejection && after === before ? "PASS" : "FAIL",
    `error="${rejection}", cohortCount ${before}->${after}; no partial cohort/session rows persisted`,
  );
}

async function item5TamperedOutOfRangeSessionIgnored(coach: { id: string; role: any }, programId: string) {
  const before = await prisma.cohort.count({ where: { programId } });
  const rejection = await captureReject(() => createCohort(coach, {
    ...validInput(programId, "2026-11-16", "2026-11-30"),
    sessions: [
      { order: 1, dateTime: new Date("2026-11-16T00:00:00.000Z") },
      { order: 2, dateTime: new Date("2026-12-31T00:00:00.000Z") },
      { order: 3, dateTime: new Date("2026-11-30T00:00:00.000Z") },
    ],
  } as any));
  const after = await prisma.cohort.count({ where: { programId } });
  push(5, rejection && after === before ? "PASS" : "FAIL", `error="${rejection}", cohortCount ${before}->${after}`);
}

async function item6TamperedDuplicateOrderIgnored(coach: { id: string; role: any }, programId: string) {
  const before = await prisma.cohort.count({ where: { programId } });
  const rejection = await captureReject(() => createCohort(coach, {
    ...validInput(programId, "2026-12-01", "2026-12-15"),
    sessions: [{ order: 1 }, { order: 1 }, { order: 3 }],
  } as any));
  const after = await prisma.cohort.count({ where: { programId } });
  push(6, rejection && after === before ? "PASS" : "FAIL", `error="${rejection}", cohortCount ${before}->${after}`);
}

async function item7ValidCohort(coach: { id: string; role: any }, programId: string, expectedSessions: number) {
  const cohort = await createCohort(coach, validInput(programId, "2027-01-01", "2027-01-15"));
  const persisted = await prisma.cohort.findUniqueOrThrow({
    where: { id: cohort.id },
    include: { sessions: { orderBy: { order: "asc" } } },
  });
  const ok =
    persisted.status === CohortStatus.OPEN &&
    persisted.sessions.length === expectedSessions &&
    persisted.sessions.every((session, index) => session.order === index + 1);
  push(7, ok ? "PASS" : "FAIL", `cohort=${persisted.id}, status=${persisted.status}, sessions=${persisted.sessions.length}, orders=${persisted.sessions.map((s) => s.order).join(",")}`);
  return { cohortId: persisted.id, sessionId: persisted.sessions[0].id };
}

async function item8AutoScheduleAndManualEdit(coach: { id: string; role: any }) {
  const program = await createQaProgram(coach.id, `${coachAPrefix} Auto 4`, ProgramStatus.PUBLISHED, 4);
  const cohort = await createCohort(coach, validInput(program.id, "2027-02-01", "2027-02-15"));
  const persisted = await prisma.cohort.findUniqueOrThrow({ where: { id: cohort.id }, include: { sessions: { orderBy: { order: "asc" } } } });
  const proposals = autoScheduleSessions({
    startDate: persisted.startDate,
    endDate: persisted.endDate,
    sessions: persisted.sessions.map((session) => ({ order: session.order })),
  });
  const gaps = proposals.slice(1).map((proposal, index) => proposal.dateTime.getTime() - proposals[index].dateTime.getTime());
  const even = gaps.every((gap) => Math.abs(gap - gaps[0]) <= 1);
  const inRange = proposals.every((proposal) => proposal.dateTime >= persisted.startDate && proposal.dateTime <= persisted.endDate);
  const customDate = new Date("2027-02-03T10:00:00.000Z");
  await updateSessions(
    coach,
    persisted.id,
    persisted.sessions.map((session, index) => ({
      id: session.id,
      title: session.title,
      description: session.description,
      dateTime: index === 1 ? customDate : session.dateTime,
      durationMinutes: session.durationMinutes,
      order: session.order,
    })),
  );
  const edited = await prisma.session.findUniqueOrThrow({ where: { id: persisted.sessions[1].id } });
  const ok = proposals.length === 4 && even && inRange && edited.dateTime.getTime() === customDate.getTime();
  push(8, ok ? "PASS" : "FAIL", `proposals=${proposals.map((p) => p.dateTime.toISOString()).join(", ")}, gapsMs=${gaps.join(",")}, editedSessionDate=${edited.dateTime.toISOString()}`);
}

async function item9CoachBCannotCreateOnCoachAProgram(coachB: { id: string; role: any }, programId: string) {
  const before = await prisma.cohort.count({ where: { programId } });
  const rejection = await captureReject(() => createCohort(coachB, validInput(programId, "2027-03-01", "2027-03-15")));
  const after = await prisma.cohort.count({ where: { programId } });
  push(9, rejection && after === before ? "PASS" : "FAIL", `error="${rejection}", Coach A program cohortCount ${before}->${after}`);
}

async function item10CoachBCannotEditCoachASession(coachB: { id: string; role: any }, cohortId: string, sessionId: string) {
  const before = await prisma.session.findUniqueOrThrow({ where: { id: sessionId } });
  const cohort = await prisma.cohort.findUniqueOrThrow({ where: { id: cohortId }, include: { sessions: { orderBy: { order: "asc" } } } });
  const rejection = await captureReject(() =>
    updateSessions(
      coachB,
      cohortId,
      cohort.sessions.map((session) => ({
        id: session.id,
        title: session.id === sessionId ? "Coach B Tamper" : session.title,
        description: session.description,
        dateTime: session.dateTime,
        durationMinutes: session.durationMinutes,
        order: session.order,
      })),
    ),
  );
  const after = await prisma.session.findUniqueOrThrow({ where: { id: sessionId } });
  const unchanged = before.title === after.title && before.dateTime.getTime() === after.dateTime.getTime();
  push(10, rejection && unchanged ? "PASS" : "FAIL", `error="${rejection}", titleBefore="${before.title}", titleAfter="${after.title}", dateUnchanged=${before.dateTime.getTime() === after.dateTime.getTime()}`);
}

async function item11ProgramSessionsCountChange(coach: { id: string; role: any }) {
  const program = await createQaProgram(coach.id, `${coachAPrefix} Change Count`, ProgramStatus.PUBLISHED, 3);
  const oldCohort = await createCohort(coach, validInput(program.id, "2027-04-01", "2027-04-15"));
  await prisma.program.update({ where: { id: program.id }, data: { sessionsCount: 4 } });
  const oldSessionCount = await prisma.session.count({ where: { cohortId: oldCohort.id } });
  const newCohort = await createCohort(coach, validInput(program.id, "2027-05-01", "2027-05-15"));
  const newSessionCount = await prisma.session.count({ where: { cohortId: newCohort.id } });
  push(11, oldSessionCount === 3 && newSessionCount === 4 ? "PASS" : "FAIL", `program=${program.id} sessionsCount changed 3->4; oldCohortSessions=${oldSessionCount}, newCohortSessions=${newSessionCount}`);
}

function validInput(programId: string, start = "2026-10-01", end = "2026-10-15") {
  return {
    programId,
    startDate: new Date(`${start}T00:00:00.000Z`),
    endDate: new Date(`${end}T00:00:00.000Z`),
    maxParticipants: 6,
  };
}

async function captureReject(fn: () => Promise<unknown>) {
  try {
    await fn();
    return "";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

function push(item: number, status: Result["status"], evidence: string) {
  results.push({ item, status, evidence });
  console.log(`${item}. ${status} - ${evidence}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
