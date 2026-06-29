import { CohortStatus, Role } from "@prisma/client";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/nextauth";
import { getPublishedProgramDetail } from "@/lib/domain/programs";
import { enrollInCohort } from "./actions";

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
    <main className="mx-auto max-w-5xl px-6 py-8">
      <p className="mb-6">
        <a className="text-sm font-medium text-slate-700" href="/programs">
          Back to programs
        </a>
      </p>

      {searchParams?.error ? (
        <p className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-red-700">
          {searchParams.error}
        </p>
      ) : null}

      {searchParams?.enrolled ? (
        <p className="mb-4 rounded border border-green-200 bg-green-50 p-3 text-green-700">
          Enrollment confirmed.
        </p>
      ) : null}

      <section className="mb-8">
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
          {formatEnum(program.domain)} · {formatEnum(program.difficulty)}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">{program.title}</h1>
        <p className="mt-3 text-slate-700">{program.description}</p>
        <dl className="mt-5 grid gap-3 md:grid-cols-2">
          <div>
            <dt className="text-sm font-medium text-slate-500">Coach</dt>
            <dd className="text-slate-900">{program.coach.name}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Target audience</dt>
            <dd className="text-slate-900">{program.targetAudience}</dd>
          </div>
        </dl>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold text-slate-950">Learning Outcomes</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">
          {program.learningOutcomes.map((outcome) => (
            <li key={outcome}>{outcome}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-slate-950">Cohorts</h2>
        {program.cohorts.length === 0 ? (
          <p className="mt-3 rounded border border-slate-200 p-4 text-slate-700">
            No cohorts are scheduled for this program yet.
          </p>
        ) : (
          <ul className="mt-3 grid gap-4">
            {program.cohorts.map((cohort) => {
              const count = cohort._count.enrollments;
              const canEnroll = isStudent && cohort.status === CohortStatus.OPEN;

              return (
                <li key={cohort.id} className="rounded border border-slate-200 p-5">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-medium text-slate-950">
                        {formatDate(cohort.startDate)} to {formatDate(cohort.endDate)}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {cohort.status} · {count}/{cohort.maxParticipants} participants
                      </p>
                    </div>

                    {canEnroll ? (
                      <form action={enrollInCohort}>
                        <input name="programId" type="hidden" value={program.id} />
                        <input name="cohortId" type="hidden" value={cohort.id} />
                        <button className="rounded bg-slate-950 px-4 py-2 font-medium text-white" type="submit">
                          Enroll
                        </button>
                      </form>
                    ) : (
                      <span className="text-sm font-medium text-slate-600">
                        {isStudent ? "Enrollment unavailable" : "Student enrollment only"}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

function formatEnum(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}
