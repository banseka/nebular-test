import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { notFound, redirect } from "next/navigation";
import { getProgramById, requireProgramOwner } from "@/lib/domain/programs";
import { getProgramCohorts } from "@/lib/domain/cohorts";
import EditProgramForm from "./EditProgramForm";
import CreateCohortForm from "./CreateCohortForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge, PageHeader, Panel } from "@/components/ui/design-system";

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
    <main className="page-shell">
      <PageHeader
        eyebrow="Coach Program"
        title={program.title}
        description="Edit the program, review cohorts, and create a cohort when the program is published."
      />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <EditProgramForm program={program} />

        <div className="space-y-6">
          <Panel>
            <h2 className="section-title">Cohorts</h2>
            {cohorts.length === 0 ? (
              <div className="mt-4">
                <EmptyState title="No cohorts created for this program yet." />
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {cohorts.map((cohort) => (
                  <li key={cohort.id} className="rounded-md border border-graphite/20 p-3">
                    <a className="focus-ring rounded-sm font-semibold text-ink" href={`/coach/cohorts/${cohort.id}/edit`}>
                      {cohort.startDate.toLocaleDateString()} to {cohort.endDate.toLocaleDateString()}
                    </a>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge tone={cohort.status === "OPEN" ? "success" : "muted"}>{cohort.status}</Badge>
                      <Badge tone="muted">{cohort._count.sessions} sessions</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {program.status === "PUBLISHED" ? (
            <Panel>
              <h2 className="section-title">Create Cohort</h2>
              <div className="mt-4">
                <CreateCohortForm programId={program.id} maxCohortSize={program.maxCohortSize} />
              </div>
            </Panel>
          ) : (
            <Panel>
              <p className="text-sm font-semibold text-graphite">Publish this program before creating cohorts.</p>
            </Panel>
          )}
        </div>
      </div>
    </main>
  );
}
