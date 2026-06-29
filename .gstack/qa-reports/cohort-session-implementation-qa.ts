import { ProgramStatus } from "@prisma/client";
import { prisma } from "../../src/lib/db/prisma";
import {
  autoScheduleSessions,
  createCohort,
  requireCohortOwner,
  updateCohort,
  updateSessions,
} from "../../src/lib/domain/cohorts";

async function main() {
  const coachA = await prisma.user.findUniqueOrThrow({
    where: { email: "coach.product@nebula.dev" },
  });
  const coachB = await prisma.user.findUniqueOrThrow({
    where: { email: "coach.data@nebula.dev" },
  });
  const publishedProgram = await prisma.program.findFirstOrThrow({
    where: { coachId: coachA.id, status: ProgramStatus.PUBLISHED },
  });
  const draftProgram = await prisma.program.findFirst({
    where: { coachId: coachA.id, status: ProgramStatus.DRAFT },
  });

  console.log(`seed: coachA=${coachA.id} coachB=${coachB.id} publishedProgram=${publishedProgram.id}`);

  if (draftProgram) {
    await expectReject(
      createCohort(
        { id: coachA.id, role: coachA.role },
        {
          programId: draftProgram.id,
          startDate: new Date("2026-09-01T00:00:00.000Z"),
          endDate: new Date("2026-09-15T00:00:00.000Z"),
          maxParticipants: 6,
        },
      ),
      "draft program cohort creation rejected",
    );
  }

  const cohort = await createCohort(
    { id: coachA.id, role: coachA.role },
    {
      programId: publishedProgram.id,
      startDate: new Date("2026-09-01T00:00:00.000Z"),
      endDate: new Date("2026-09-15T00:00:00.000Z"),
      maxParticipants: 6,
    },
  );

  console.log(`created: cohort=${cohort.id} status=${cohort.status} sessions=${cohort.sessions.length}`);
  assert(cohort.sessions.length === publishedProgram.sessionsCount, "generated sessions match program.sessionsCount");
  assert(cohort.sessions.every((session, index) => session.order === index + 1), "generated sessions are sequential");

  const updatedSessions = cohort.sessions.map((session, index) => ({
    id: session.id,
    title: index === 0 ? "QA Updated Kickoff" : session.title,
    description: session.description,
    dateTime: session.dateTime,
    durationMinutes: session.durationMinutes,
    order: session.order,
  }));
  await updateSessions({ id: coachA.id, role: coachA.role }, cohort.id, updatedSessions);
  const edited = await prisma.session.findUniqueOrThrow({ where: { id: cohort.sessions[0].id } });
  assert(edited.title === "QA Updated Kickoff", "session edit persisted");

  await updateCohort({ id: coachA.id, role: coachA.role }, { cohortId: cohort.id, status: "CLOSED" });
  const closed = await prisma.cohort.findUniqueOrThrow({ where: { id: cohort.id } });
  assert(closed.status === "CLOSED", "cohort status update persisted");

  const proposals = autoScheduleSessions({
    startDate: cohort.startDate,
    endDate: cohort.endDate,
    sessions: cohort.sessions.map((session) => ({ order: session.order })),
  });
  assert(proposals.length === publishedProgram.sessionsCount, "auto-schedule returns one proposal per session");
  assert(
    proposals.every(
      (proposal) =>
        proposal.dateTime.getTime() >= cohort.startDate.getTime() &&
        proposal.dateTime.getTime() <= cohort.endDate.getTime(),
    ),
    "auto-schedule proposals stay inside cohort range",
  );

  await expectReject(requireCohortOwner(cohort.id, coachB.id), "Coach B cannot access Coach A cohort");
  await expectReject(
    updateSessions({ id: coachB.id, role: coachB.role }, cohort.id, updatedSessions),
    "Coach B cannot update Coach A sessions",
  );
}

function assert(condition: boolean, label: string) {
  if (!condition) {
    throw new Error(`FAIL: ${label}`);
  }
  console.log(`PASS: ${label}`);
}

async function expectReject(promise: Promise<unknown>, label: string) {
  try {
    await promise;
  } catch {
    console.log(`PASS: ${label}`);
    return;
  }
  throw new Error(`FAIL: ${label}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
