import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { notFound, redirect } from "next/navigation";
import { getProgramById, requireProgramOwner } from "@/lib/domain/programs";
import { getProgramCohorts } from "@/lib/domain/cohorts";
import EditProgramForm from "./EditProgramForm";
import CreateCohortForm from "./CreateCohortForm";

interface Props {
  params: { id: string };
}

export default async function EditProgramPage({ params }: Props) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "COACH") {
    redirect("/auth/signin");
  }

  const program = await getProgramById(params.id);
  if (!program) {
    notFound();
  }

  try {
    await requireProgramOwner(params.id, session.user.id);
  } catch {
    redirect("/coach/programs");
  }

  const cohorts = await getProgramCohorts(program.id);

  return (
    <div>
      <EditProgramForm program={program} />

      <section>
        <h2>Cohorts</h2>
        {cohorts.length === 0 ? (
          <p>No cohorts created for this program yet.</p>
        ) : (
          <ul>
            {cohorts.map((cohort) => (
              <li key={cohort.id}>
                <a href={`/coach/cohorts/${cohort.id}/edit`}>
                  {cohort.startDate.toLocaleDateString()} to {cohort.endDate.toLocaleDateString()}
                </a>
                <span> &mdash; {cohort.status} &mdash; {cohort._count.sessions} session(s)</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {program.status === "PUBLISHED" ? (
        <section>
          <h2>Create Cohort</h2>
          <CreateCohortForm programId={program.id} maxCohortSize={program.maxCohortSize} />
        </section>
      ) : (
        <p>Publish this program before creating cohorts.</p>
      )}
    </div>
  );
}
