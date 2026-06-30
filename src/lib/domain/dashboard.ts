import { CohortStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { buildPublishedProgramWhere } from "@/lib/domain/programs";

export type AdminDashboardData = {
  counts: {
    totalPrograms: number;
    publishedPrograms: number;
    activeCohorts: number;
    totalEnrollments: number;
    totalStudents: number;
    totalCoaches: number;
  };
  upcomingSessions: Array<{
    id: string;
    title: string;
    dateTime: Date;
    cohort: {
      startDate: Date;
      endDate: Date;
      program: {
        title: string;
      };
    };
  }>;
  latestEnrollments: Array<{
    id: string;
    enrolledAt: Date;
    student: {
      name: string;
    };
    cohort: {
      startDate: Date;
      endDate: Date;
      program: {
        title: string;
      };
    };
  }>;
};

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const [
    totalPrograms,
    publishedPrograms,
    activeCohorts,
    totalEnrollments,
    totalStudents,
    totalCoaches,
    upcomingSessions,
    latestEnrollments,
  ] = await Promise.all([
    prisma.program.count(),
    prisma.program.count({ where: buildPublishedProgramWhere({}) }),
    prisma.cohort.count({
      where: { status: { in: [CohortStatus.OPEN, CohortStatus.FULL] } },
    }),
    prisma.enrollment.count(),
    prisma.user.count({ where: { role: Role.STUDENT } }),
    prisma.user.count({ where: { role: Role.COACH } }),
    prisma.session.findMany({
      where: { dateTime: { gte: new Date() } },
      orderBy: { dateTime: "asc" },
      take: 10,
      include: {
        cohort: {
          include: {
            program: { select: { title: true } },
          },
        },
      },
    }),
    prisma.enrollment.findMany({
      orderBy: { enrolledAt: "desc" },
      take: 10,
      include: {
        student: { select: { name: true } },
        cohort: {
          include: {
            program: { select: { title: true } },
          },
        },
      },
    }),
  ]);

  return {
    counts: {
      totalPrograms,
      publishedPrograms,
      activeCohorts,
      totalEnrollments,
      totalStudents,
      totalCoaches,
    },
    upcomingSessions,
    latestEnrollments,
  };
}
