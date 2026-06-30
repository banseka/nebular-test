import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { redirect } from "next/navigation";
import { getCoachPrograms } from "@/lib/domain/programs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge, ButtonLink, PageHeader, Panel } from "@/components/ui/design-system";
import { formatEnum } from "@/lib/utils";

export default async function CoachProgramsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "COACH") {
    redirect("/auth/signin");
  }

  const programs = await getCoachPrograms(session.user.id);

  return (
    <main className="page-shell">
      <PageHeader
        eyebrow="Coach Workspace"
        title="My Programs"
        description="Create, edit, publish, and open cohorts for your job immersion programs."
        action={<ButtonLink href="/coach/programs/new">Create Program</ButtonLink>}
      />

      {programs.length === 0 ? (
        <EmptyState
          title="You haven't created any programs yet"
          cta={{ label: "Create a program", href: "/coach/programs/new" }}
        />
      ) : (
        <ul className="grid gap-4">
          {programs.map((program) => (
            <li key={program.id}>
              <Panel>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="font-sans text-2xl font-bold tracking-tight text-ink">
                      <a className="focus-ring rounded-sm" href={`/coach/programs/${program.id}`}>
                        {program.title}
                      </a>
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge>{formatEnum(program.domain)}</Badge>
                      <Badge tone={program.status === "PUBLISHED" ? "success" : "muted"}>
                        {program.status}
                      </Badge>
                      <Badge tone="muted">{program._count.cohorts} cohorts</Badge>
                    </div>
                  </div>
                  <ButtonLink href={`/coach/programs/${program.id}`} variant="secondary">Edit</ButtonLink>
                </div>
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
