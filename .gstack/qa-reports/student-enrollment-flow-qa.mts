import { PrismaClient, CohortStatus, Difficulty, Domain, ProgramStatus, Role } from "@prisma/client";
import { DEFAULT_DEV_PASSWORD, hashPassword } from "@/lib/auth/passwords";
import { enrollStudentInCohort } from "@/lib/domain/enrollments";

const baseUrl = "http://127.0.0.1:3000";
const prisma = new PrismaClient();
const stamp = Date.now();
const password = DEFAULT_DEV_PASSWORD;
const report: Array<{ item: number | string; status: "PASS" | "FAIL" | "NOT TESTED"; evidence: string }> = [];

class CookieJar {
  private cookies = new Map<string, string>();

  header() {
    return Array.from(this.cookies.entries()).map(([key, value]) => `${key}=${value}`).join("; ");
  }

  store(response: Response) {
    const setCookie = response.headers.get("set-cookie");
    if (!setCookie) return;

    for (const chunk of splitSetCookie(setCookie)) {
      const [pair] = chunk.split(";");
      const index = pair.indexOf("=");
      if (index > 0) {
        this.cookies.set(pair.slice(0, index), pair.slice(index + 1));
      }
    }
  }
}

function splitSetCookie(value: string) {
  return value.split(/,(?=\s*[^;,]+=)/g).map((part) => part.trim());
}

function visibleText(html: string) {
  return html
    .replace(/<!--.*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function request(path: string, jar: CookieJar, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const cookie = jar.header();
  if (cookie) headers.set("cookie", cookie);
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    redirect: "manual",
  });
  jar.store(response);
  return response;
}

async function signIn(email: string) {
  const jar = new CookieJar();
  const csrfResponse = await request("/api/auth/csrf", jar);
  const csrf = await csrfResponse.json() as { csrfToken: string };
  const body = new URLSearchParams({
    csrfToken: csrf.csrfToken,
    email,
    password,
    redirect: "false",
    json: "true",
  });
  const response = await request("/api/auth/callback/credentials", jar, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
    },
    body,
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Signin failed for ${email}: ${response.status} ${text}`);
  }
  return jar;
}

function pass(item: number | string, evidence: string) {
  report.push({ item, status: "PASS", evidence });
}

function fail(item: number | string, evidence: string) {
  report.push({ item, status: "FAIL", evidence });
}

async function ensureUser(id: string, email: string, name: string, role = Role.STUDENT) {
  const passwordHash = await hashPassword(password);
  return prisma.user.upsert({
    where: { email },
    update: { id, name, role, passwordHash },
    create: { id, email, name, role, passwordHash },
  });
}

async function ensureProgram(input: {
  id: string;
  title: string;
  status: ProgramStatus;
  coachId: string;
  sessionsCount?: number;
}) {
  return prisma.program.upsert({
    where: { id: input.id },
    update: {
      title: input.title,
      description: `${input.title} QA description`,
      domain: Domain.PRODUCT,
      targetAudience: "QA students",
      difficulty: Difficulty.BEGINNER,
      sessionsCount: input.sessionsCount ?? 3,
      recommendedCohortSize: 2,
      maxCohortSize: 4,
      learningOutcomes: ["QA outcome"],
      status: input.status,
      coachId: input.coachId,
    },
    create: {
      id: input.id,
      title: input.title,
      description: `${input.title} QA description`,
      domain: Domain.PRODUCT,
      targetAudience: "QA students",
      difficulty: Difficulty.BEGINNER,
      sessionsCount: input.sessionsCount ?? 3,
      recommendedCohortSize: 2,
      maxCohortSize: 4,
      learningOutcomes: ["QA outcome"],
      status: input.status,
      coachId: input.coachId,
    },
  });
}

async function ensureCohort(input: {
  id: string;
  programId: string;
  startDate: Date;
  endDate: Date;
  maxParticipants: number;
  status?: CohortStatus;
}) {
  await prisma.cohort.upsert({
    where: { id: input.id },
    update: {
      programId: input.programId,
      startDate: input.startDate,
      endDate: input.endDate,
      maxParticipants: input.maxParticipants,
      status: input.status ?? CohortStatus.OPEN,
    },
    create: {
      id: input.id,
      programId: input.programId,
      startDate: input.startDate,
      endDate: input.endDate,
      maxParticipants: input.maxParticipants,
      status: input.status ?? CohortStatus.OPEN,
    },
  });

  for (let order = 1; order <= 3; order += 1) {
    await prisma.session.upsert({
      where: { cohortId_order: { cohortId: input.id, order } },
      update: {
        title: `QA Session ${order}`,
        description: `QA Session ${order}`,
        dateTime: new Date(input.startDate.getTime() + (order - 1) * 24 * 60 * 60 * 1000),
        durationMinutes: 45,
      },
      create: {
        cohortId: input.id,
        title: `QA Session ${order}`,
        description: `QA Session ${order}`,
        dateTime: new Date(input.startDate.getTime() + (order - 1) * 24 * 60 * 60 * 1000),
        durationMinutes: 45,
        order,
      },
    });
  }
}

async function enrollmentCount(studentId: string, cohortId: string) {
  return prisma.enrollment.count({ where: { studentId, cohortId } });
}

async function main() {
  const admin = await prisma.user.findFirstOrThrow({ where: { role: Role.ADMIN } });
  const coach = await prisma.user.findFirstOrThrow({ where: { role: Role.COACH } });
  const seededStudent = await prisma.user.findFirstOrThrow({ where: { role: Role.STUDENT } });

  const studentA = await ensureUser(`qa-student-a-${stamp}`, `qa.student.a.${stamp}@nebula.dev`, "QA Student A");
  const studentB = await ensureUser(`qa-student-b-${stamp}`, `qa.student.b.${stamp}@nebula.dev`, "QA Student B");
  const studentC = await ensureUser(`qa-student-c-${stamp}`, `qa.student.c.${stamp}@nebula.dev`, "QA Student C");
  const studentD = await ensureUser(`qa-student-d-${stamp}`, `qa.student.d.${stamp}@nebula.dev`, "QA Student D");
  const studentE = await ensureUser(`qa-student-e-${stamp}`, `qa.student.e.${stamp}@nebula.dev`, "QA Student E");

  const published = await ensureProgram({
    id: `qa-program-published-${stamp}`,
    title: `QA Enrollment Published ${stamp}`,
    status: ProgramStatus.PUBLISHED,
    coachId: coach.id,
  });
  const draft = await ensureProgram({
    id: `qa-program-draft-${stamp}`,
    title: `QA Enrollment Draft ${stamp}`,
    status: ProgramStatus.DRAFT,
    coachId: coach.id,
  });
  const archived = await ensureProgram({
    id: `qa-program-archived-${stamp}`,
    title: `QA Enrollment Archived ${stamp}`,
    status: ProgramStatus.ARCHIVED,
    coachId: coach.id,
  });

  const cohortA = `qa-cohort-a-${stamp}`;
  const cohortB = `qa-cohort-b-${stamp}`;
  const lastSeatCohort = `qa-cohort-last-seat-${stamp}`;
  const raceCohort = `qa-cohort-race-${stamp}`;
  const closedCohort = `qa-cohort-closed-${stamp}`;

  await ensureCohort({
    id: cohortA,
    programId: published.id,
    startDate: new Date("2028-01-01T00:00:00.000Z"),
    endDate: new Date("2028-01-10T00:00:00.000Z"),
    maxParticipants: 4,
  });
  await ensureCohort({
    id: cohortB,
    programId: published.id,
    startDate: new Date("2028-02-01T00:00:00.000Z"),
    endDate: new Date("2028-02-10T00:00:00.000Z"),
    maxParticipants: 4,
  });
  await ensureCohort({
    id: lastSeatCohort,
    programId: published.id,
    startDate: new Date("2028-03-01T00:00:00.000Z"),
    endDate: new Date("2028-03-10T00:00:00.000Z"),
    maxParticipants: 2,
  });
  await ensureCohort({
    id: raceCohort,
    programId: published.id,
    startDate: new Date("2028-04-01T00:00:00.000Z"),
    endDate: new Date("2028-04-10T00:00:00.000Z"),
    maxParticipants: 2,
  });
  await ensureCohort({
    id: closedCohort,
    programId: published.id,
    startDate: new Date("2028-05-01T00:00:00.000Z"),
    endDate: new Date("2028-05-10T00:00:00.000Z"),
    maxParticipants: 4,
    status: CohortStatus.CLOSED,
  });

  await prisma.enrollment.create({ data: { studentId: seededStudent.id, cohortId: lastSeatCohort } });
  await prisma.enrollment.create({ data: { studentId: seededStudent.id, cohortId: raceCohort } });

  const prereq = {
    users: await prisma.user.groupBy({ by: ["role"], _count: true }),
    programs: await prisma.program.groupBy({ by: ["status"], _count: true }),
    cohorts: await prisma.cohort.groupBy({ by: ["status"], _count: true }),
  };
  const hasDraft = prereq.programs.some((row) => row.status === ProgramStatus.DRAFT && row._count > 0);
  const hasArchived = prereq.programs.some((row) => row.status === ProgramStatus.ARCHIVED && row._count > 0);
  const hasPublished = prereq.programs.some((row) => row.status === ProgramStatus.PUBLISHED && row._count > 0);
  const hasOpen = prereq.cohorts.some((row) => row.status === CohortStatus.OPEN && row._count > 0);
  const hasStudents = prereq.users.some((row) => row.role === Role.STUDENT && row._count > 0);
  if (!hasDraft || !hasArchived || !hasPublished || !hasOpen || !hasStudents) {
    throw new Error(`DB prerequisite failed: ${JSON.stringify(prereq)}`);
  }

  const studentJar = await signIn(studentA.email);
  const programsResponse = await request("/programs", studentJar);
  const programsHtml = await programsResponse.text();
  const item1Ok = programsResponse.status === 200 &&
    programsHtml.includes(published.title) &&
    !programsHtml.includes(draft.title) &&
    !programsHtml.includes(archived.title);
  (item1Ok ? pass : fail)(1, `GET /programs status ${programsResponse.status}; DB has DRAFT ${draft.id} and ARCHIVED ${archived.id}; rendered published=${programsHtml.includes(published.title)}, draft=${programsHtml.includes(draft.title)}, archived=${programsHtml.includes(archived.title)}.`);

  const titleResponse = await request(`/programs?title=${encodeURIComponent("Enrollment Published")}`, studentJar);
  const titleHtml = await titleResponse.text();
  const domainResponse = await request("/programs?domain=PRODUCT", studentJar);
  const domainHtml = await domainResponse.text();
  const coachResponse = await request(`/programs?coach=${encodeURIComponent(coach.name.split(" ")[0])}`, studentJar);
  const coachHtml = await coachResponse.text();
  const item2Ok = titleHtml.includes(published.title) && !titleHtml.includes("Data Storytelling Lab") &&
    domainHtml.includes(published.title) && coachHtml.includes(published.title);
  (item2Ok ? pass : fail)(2, `title filter rendered QA program=${titleHtml.includes(published.title)} and excluded Data Storytelling Lab=${!titleHtml.includes("Data Storytelling Lab")}; domain PRODUCT rendered QA program=${domainHtml.includes(published.title)}; coach partial "${coach.name.split(" ")[0]}" rendered QA program=${coachHtml.includes(published.title)}.`);

  const draftResponse = await request(`/programs/${draft.id}`, studentJar);
  const draftHtml = await draftResponse.text();
  const archivedResponse = await request(`/programs/${archived.id}`, studentJar);
  const archivedHtml = await archivedResponse.text();
  const item3Ok = draftResponse.status === 404 && archivedResponse.status === 404 &&
    !draftHtml.includes(draft.title) && !archivedHtml.includes(archived.title);
  (item3Ok ? pass : fail)(3, `DRAFT ${draft.id} response ${draftResponse.status}, rendered title=${draftHtml.includes(draft.title)}; ARCHIVED ${archived.id} response ${archivedResponse.status}, rendered title=${archivedHtml.includes(archived.title)}.`);

  const detailResponse = await request(`/programs/${published.id}`, studentJar);
  const detailHtml = await detailResponse.text();
  const detailText = visibleText(detailHtml);
  const cohortADb = await prisma.cohort.findUniqueOrThrow({
    where: { id: cohortA },
    include: { _count: { select: { enrollments: true } } },
  });
  const countText = `${cohortADb._count.enrollments}/${cohortADb.maxParticipants} participants`;
  const item4Ok = detailResponse.status === 200 && detailText.includes("OPEN") && detailText.includes(countText);
  (item4Ok ? pass : fail)(4, `GET /programs/${published.id} status ${detailResponse.status}; expected count text "${countText}" from DB and rendered=${detailText.includes(countText)}.`);

  await enrollStudentInCohort({ id: studentA.id, role: Role.STUDENT }, { cohortId: cohortA });
  const step5Enrollment = await prisma.enrollment.findUnique({
    where: { studentId_cohortId: { studentId: studentA.id, cohortId: cohortA } },
  });
  const myProgramsResponse = await request("/my-programs", studentJar);
  const myProgramsHtml = await myProgramsResponse.text();
  const item5Ok = !!step5Enrollment &&
    myProgramsResponse.status === 200 &&
    myProgramsHtml.includes(published.title) &&
    myProgramsHtml.includes(coach.name) &&
    myProgramsHtml.includes("QA Session 1") &&
    myProgramsHtml.includes("QA Session 2") &&
    myProgramsHtml.includes("QA Session 3");
  (item5Ok ? pass : fail)(5, `Enrollment row id=${step5Enrollment?.id ?? "missing"} for studentId=${studentA.id}, cohortId=${cohortA}; /my-programs status ${myProgramsResponse.status}; rendered program=${myProgramsHtml.includes(published.title)}, coach=${myProgramsHtml.includes(coach.name)}, sessions 1/2/3=${myProgramsHtml.includes("QA Session 1")}/${myProgramsHtml.includes("QA Session 2")}/${myProgramsHtml.includes("QA Session 3")}.`);

  let duplicateError = "";
  try {
    await enrollStudentInCohort({ id: studentA.id, role: Role.STUDENT }, { cohortId: cohortA });
  } catch (error) {
    duplicateError = error instanceof Error ? error.message : String(error);
  }
  const duplicateCount = await enrollmentCount(studentA.id, cohortA);
  const item6Ok = duplicateError === "Already enrolled in this cohort" && duplicateCount === 1;
  (item6Ok ? pass : fail)(6, `Duplicate direct call error="${duplicateError}"; DB count for (${studentA.id}, ${cohortA})=${duplicateCount}.`);

  await enrollStudentInCohort({ id: studentA.id, role: Role.STUDENT }, { cohortId: cohortB });
  const differentCohortCount = await enrollmentCount(studentA.id, cohortB);
  const item7Ok = differentCohortCount === 1;
  (item7Ok ? pass : fail)(7, `Same student enrolled in second cohort under same program; DB count for (${studentA.id}, ${cohortB})=${differentCohortCount}.`);

  await enrollStudentInCohort({ id: studentB.id, role: Role.STUDENT }, { cohortId: lastSeatCohort });
  const lastSeatDb = await prisma.cohort.findUniqueOrThrow({
    where: { id: lastSeatCohort },
    include: { _count: { select: { enrollments: true } } },
  });
  const lastSeatEnrollment = await enrollmentCount(studentB.id, lastSeatCohort);
  const item8Ok = lastSeatEnrollment === 1 &&
    lastSeatDb._count.enrollments === lastSeatDb.maxParticipants &&
    lastSeatDb.status === CohortStatus.FULL;
  (item8Ok ? pass : fail)(8, `After final-seat enrollment: student enrollment count=${lastSeatEnrollment}; cohort count=${lastSeatDb._count.enrollments}/${lastSeatDb.maxParticipants}; status=${lastSeatDb.status}.`);

  let fullError = "";
  try {
    await enrollStudentInCohort({ id: studentC.id, role: Role.STUDENT }, { cohortId: lastSeatCohort });
  } catch (error) {
    fullError = error instanceof Error ? error.message : String(error);
  }
  const fullDb = await prisma.cohort.findUniqueOrThrow({
    where: { id: lastSeatCohort },
    include: { _count: { select: { enrollments: true } } },
  });
  const item9Ok = fullError === "Cohort is full" && fullDb._count.enrollments === fullDb.maxParticipants;
  (item9Ok ? pass : fail)(9, `Direct domain/server-action path rejected with "${fullError}"; final count=${fullDb._count.enrollments}/${fullDb.maxParticipants}.`);

  const [raceA, raceB] = await Promise.allSettled([
    enrollStudentInCohort({ id: studentC.id, role: Role.STUDENT }, { cohortId: raceCohort }),
    enrollStudentInCohort({ id: studentD.id, role: Role.STUDENT }, { cohortId: raceCohort }),
  ]);
  const raceDb = await prisma.cohort.findUniqueOrThrow({
    where: { id: raceCohort },
    include: { _count: { select: { enrollments: true } } },
  });
  const raceSuccesses = [raceA, raceB].filter((result) => result.status === "fulfilled").length;
  const raceErrors = [raceA, raceB].filter((result) => result.status === "rejected").map((result) => result.reason instanceof Error ? result.reason.message : String(result.reason));
  const item10Ok = raceSuccesses === 1 && raceErrors.length === 1 && raceDb._count.enrollments === raceDb.maxParticipants;
  (item10Ok ? pass : fail)(10, `Concurrent Promise.allSettled direct calls: successes=${raceSuccesses}, errors=${JSON.stringify(raceErrors)}, final count=${raceDb._count.enrollments}/${raceDb.maxParticipants}, status=${raceDb.status}.`);

  let closedError = "";
  try {
    await enrollStudentInCohort({ id: studentE.id, role: Role.STUDENT }, { cohortId: closedCohort });
  } catch (error) {
    closedError = error instanceof Error ? error.message : String(error);
  }
  const closedCount = await enrollmentCount(studentE.id, closedCohort);
  const item11Ok = closedError === "Cohort is not open for enrollment" && closedCount === 0;
  (item11Ok ? pass : fail)(11, `CLOSED cohort direct call error="${closedError}"; DB count for (${studentE.id}, ${closedCohort})=${closedCount}.`);

  let coachError = "";
  let adminError = "";
  try {
    await enrollStudentInCohort({ id: coach.id, role: Role.COACH }, { cohortId: cohortA });
  } catch (error) {
    coachError = error instanceof Error ? error.message : String(error);
  }
  try {
    await enrollStudentInCohort({ id: admin.id, role: Role.ADMIN }, { cohortId: cohortA });
  } catch (error) {
    adminError = error instanceof Error ? error.message : String(error);
  }
  const item12Ok = coachError === "Only students can enroll in cohorts" && adminError === "Only students can enroll in cohorts";
  (item12Ok ? pass : fail)(12, `Coach direct call error="${coachError}"; Admin direct call error="${adminError}".`);

  console.log(JSON.stringify({ stamp, prereq, report }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
