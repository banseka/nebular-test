import { PrismaClient, CohortStatus, ProgramStatus, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.groupBy({ by: ["role"], _count: true });
  const programs = await prisma.program.groupBy({ by: ["status"], _count: true });
  const cohorts = await prisma.cohort.groupBy({ by: ["status"], _count: true });
  const samples = await prisma.program.findMany({
    select: {
      id: true,
      title: true,
      status: true,
      coach: { select: { name: true } },
      cohorts: {
        select: {
          id: true,
          status: true,
          startDate: true,
          endDate: true,
          maxParticipants: true,
          _count: { select: { enrollments: true, sessions: true } },
        },
      },
    },
    orderBy: { title: "asc" },
  });

  console.log(JSON.stringify({ users, programs, cohorts, samples }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
