import { Role } from "@prisma/client";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/nextauth";
import { getStudentEnrollments } from "@/lib/domain/enrollments";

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
    <main className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-slate-950">My Programs</h1>
        <p className="mt-2 text-slate-700">
          Your enrolled cohorts and session schedules.
        </p>
      </div>

      {enrollments.length === 0 ? (
        <div className="rounded border border-slate-200 p-5">
          <p className="text-slate-700">You are not enrolled in any cohorts yet.</p>
          <p className="mt-4">
            <a className="rounded bg-slate-950 px-4 py-2 font-medium text-white" href="/programs">
              Browse programs
            </a>
          </p>
        </div>
      ) : (
        <ul className="grid gap-5">
          {enrollments.map((enrollment) => {
            const cohort = enrollment.cohort;
            const program = cohort.program;

            return (
              <li key={enrollment.id} className="rounded border border-slate-200 p-5">
                <div className="mb-4">
                  <h2 className="text-xl font-semibold text-slate-950">
                    <a href={`/programs/${program.id}`}>{program.title}</a>
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Coach {program.coach.name} · {formatDate(cohort.startDate)} to {formatDate(cohort.endDate)} · {cohort._count.enrollments}/{cohort.maxParticipants} participants
                  </p>
                </div>

                <h3 className="font-medium text-slate-900">Session schedule</h3>
                <ol className="mt-3 space-y-3">
                  {cohort.sessions.map((session) => (
                    <li key={session.id} className="rounded bg-slate-50 p-3">
                      <p className="font-medium text-slate-950">
                        {session.order}. {session.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {formatDateTime(session.dateTime)} · {session.durationMinutes} minutes
                      </p>
                    </li>
                  ))}
                </ol>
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

function formatDateTime(value: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}
