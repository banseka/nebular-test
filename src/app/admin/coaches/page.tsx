import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { redirect } from "next/navigation";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAdminCoaches } from "@/lib/domain/users";
import { ButtonLink, PageHeader, Panel } from "@/components/ui/design-system";

export default async function CoachesListPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    redirect("/auth/signin");
  }

  const coaches = await getAdminCoaches();

  return (
    <main className="page-shell">
      <PageHeader
        eyebrow="Admin"
        title="Coaches"
        description="Review coach accounts created for Nebula programs."
        action={<ButtonLink href="/admin/coaches/new">Create Coach</ButtonLink>}
      />

      {coaches.length === 0 ? (
        <EmptyState title="No coaches yet" />
      ) : (
        <Panel>
          <ul className="divide-y divide-graphite/15">
            {coaches.map((coach) => (
              <li key={coach.id} className="flex flex-col gap-1 py-3 md:flex-row md:items-center md:justify-between">
                <span className="font-semibold text-ink">{coach.name}</span>
                <span className="font-mono text-sm text-graphite">{coach.email}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </main>
  );
}
