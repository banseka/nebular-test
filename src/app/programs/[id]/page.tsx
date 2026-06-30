import { CohortStatus, Role } from "@prisma/client";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/nextauth";
import { getPublishedProgramDetail } from "@/lib/domain/programs";
import { enrollInCohort } from "./actions";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge, Button, ButtonLink, PageHeader, Panel } from "@/components/ui/design-system";
import { SessionRail } from "@/components/schedule/SessionRail";
import { formatEnum } from "@/lib/utils";

type ProgramDetailPageProps = {
  params: { id: string };
  searchParams?: {
    error?: string;
    enrolled?: string;
  };
};

export default async function ProgramDetailPage({ params, searchParams }: ProgramDetailPageProps) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/auth/signin");
  }

  const program = await getPublishedProgramDetail(params.id);
  if (!program) {
    notFound();
  }

  const isStudent = session.user.role === Role.STUDENT;

  return (
    <main className="page-shell">
      <p className="mb-6">
        <ButtonLink href="/programs" variant="secondary">
          Back to programs
        </ButtonLink>
      </p>

      {searchParams?.error ? (
        <p className="mb-4 rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">
          {searchParams.error}
        </p>
      ) : null}

      {searchParams?.enrolled ? (
        <p className="mb-4 rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm font-semibold text-success">
          Enrollment confirmed.
        </p>
      ) : null}

      <PageHeader
        eyebrow={`${formatEnum(program.domain)} / ${formatEnum(program.difficulty)}`}
        title={program.title}
        description={program.description}
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <Panel>
          <h2 className="section-title">Learning Outcomes</h2>
          <ul className="mt-4 grid gap-3 text-sm leading-6 text-graphite">
            {program.learningOutcomes.map((outcome) => (
              <li key={outcome} className="rounded-md border border-graphite/20 bg-surface px-3 py-2">
                {outcome}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel>
          <h2 className="section-title">Program Details</h2>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="eyebrow">Coach</dt>
              <dd className="mt-1 text-sm font-semibold text-ink">{program.coach.name}</dd>
            </div>
            <div>
              <dt className="eyebrow">Target Audience</dt>
              <dd className="mt-1 text-sm leading-6 text-graphite">{program.targetAudience}</dd>
            </div>
            <div>
              <dt className="eyebrow">Sessions</dt>
              <dd className="mt-1 font-mono text-sm text-ink">{program.sessionsCount}</dd>
            </div>
          </dl>
        </Panel>
      </div>

      <section className="mt-8">
        <h2 className="section-title">Cohorts</h2>
        {program.cohorts.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No cohorts are scheduled for this program yet." />
          </div>
        ) : (
          <ul className="mt-4 grid gap-5">
            {program.cohorts.map((cohort) => {
              const count = cohort._count.enrollments;
              const canEnroll = isStudent && cohort.status === CohortStatus.OPEN;

              return (
                <li key={cohort.id}>
                  <Panel>
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={cohort.status === CohortStatus.OPEN ? "success" : "muted"}>
                            {cohort.status}
                          </Badge>
                          <span className="font-mono text-sm text-graphite">
                            {formatDate(cohort.startDate)} to {formatDate(cohort.endDate)}
                          </span>
                        </div>
                        <p className="mt-2 font-mono text-sm text-ink">
                          {count} / {cohort.maxParticipants} participants
                        </p>
                      </div>

                      {canEnroll ? (
                        <form action={enrollInCohort}>
                          <input name="programId" type="hidden" value={program.id} />
                          <input name="cohortId" type="hidden" value={cohort.id} />
                          <Button type="submit">Enroll</Button>
                        </form>
                      ) : (
                        <span className="text-sm font-semibold text-graphite">
                          {isStudent ? "Enrollment unavailable" : "Student enrollment only"}
                        </span>
                      )}
                    </div>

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
      </section>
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
