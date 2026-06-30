import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/nextauth";
import { getCohortById, requireCohortOwner } from "@/lib/domain/cohorts";
import { ButtonLink, PageHeader, Panel } from "@/components/ui/design-system";
import { SessionRail } from "@/components/schedule/SessionRail";
import EditCohortSessionsForm from "./EditCohortSessionsForm";

interface Props {
  params: { id: string };
}

export default async function EditCohortPage({ params }: Props) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "COACH") {
    redirect("/auth/signin");
  }

  try {
    await requireCohortOwner(params.id, session.user.id);
  } catch {
    redirect("/coach/programs");
  }

  const cohort = await getCohortById(params.id);
  if (!cohort) {
    notFound();
  }

  return (
    <main className="page-shell">
      <PageHeader
        eyebrow="Coach Cohort"
        title={cohort.program.title}
        description={`${formatDate(cohort.startDate)} to ${formatDate(cohort.endDate)} / max ${cohort.maxParticipants} participants / status ${cohort.status}`}
        action={<ButtonLink href={`/coach/programs/${cohort.program.id}`} variant="secondary">Back to program</ButtonLink>}
      />

      <Panel className="mb-6">
        <h2 className="section-title">Session Rail</h2>
        <SessionRail
          schedule={{
            cohortId: cohort.id,
            startDate: cohort.startDate,
            endDate: cohort.endDate,
            sessions: cohort.sessions,
          }}
        />
      </Panel>

      <EditCohortSessionsForm cohort={cohort} />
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
