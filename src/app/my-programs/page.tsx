import { Role } from "@prisma/client";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/nextauth";
import { getStudentEnrollments } from "@/lib/domain/enrollments";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge, PageHeader, Panel } from "@/components/ui/design-system";
import { SessionRail } from "@/components/schedule/SessionRail";

export default async function MyProgramsPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/auth/signin");
  }
  if (session.user.role !== Role.STUDENT) {
    redirect("/");
  }

  const enrollments = await getStudentEnrollments(session.user.id);

  return (
    <main className="page-shell">
      <PageHeader
        eyebrow="Student Manifest"
        title="My Programs"
        description="Your enrolled cohorts, participant counts, and session schedules."
      />

      {enrollments.length === 0 ? (
        <EmptyState
          title="You haven't enrolled in any programs yet"
          description="Browse published programs and choose an open cohort when you are ready."
          cta={{ label: "Browse programs", href: "/programs" }}
        />
      ) : (
        <ul className="grid gap-5">
          {enrollments.map((enrollment) => {
            const cohort = enrollment.cohort;
            const program = cohort.program;

            return (
              <li key={enrollment.id}>
                <Panel>
                  <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <h2 className="font-sans text-2xl font-bold tracking-tight text-ink">
                        <a className="focus-ring rounded-sm" href={`/programs/${program.id}`}>
                          {program.title}
                        </a>
                      </h2>
                      <p className="mt-2 text-sm text-graphite">Coach {program.coach.name}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone="success">{cohort.status}</Badge>
                      <Badge tone="muted">
                        {cohort._count.enrollments} / {cohort.maxParticipants}
                      </Badge>
                    </div>
                  </div>

                  <p className="font-mono text-sm text-graphite">
                    {formatDate(cohort.startDate)} to {formatDate(cohort.endDate)}
                  </p>
                  <SessionRail
                    schedule={{
                      cohortId: cohort.id,
                      startDate: cohort.startDate,
                      endDate: cohort.endDate,
                      sessions: cohort.sessions,
                    }}
                  />
                </Panel>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}
