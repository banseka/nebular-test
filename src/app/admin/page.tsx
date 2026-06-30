import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { redirect } from "next/navigation";
import { getAdminDashboardData } from "@/lib/domain/dashboard";
import { DashboardCounts } from "@/components/admin/DashboardCounts";
import { UpcomingSessions } from "@/components/admin/UpcomingSessions";
import { LatestEnrollments } from "@/components/admin/LatestEnrollments";
import { ButtonLink, PageHeader, Panel } from "@/components/ui/design-system";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    redirect("/auth/signin");
  }

  const data = await getAdminDashboardData();

  return (
    <main className="page-shell">
      <PageHeader
        eyebrow="Admin Monitor"
        title="Admin Dashboard"
        description={`Welcome, ${session.user.name}. Monitor programs, cohorts, sessions, and enrollments.`}
        action={<ButtonLink href="/admin/coaches/new">Create User</ButtonLink>}
      />

      <DashboardCounts counts={data.counts} />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <UpcomingSessions sessions={data.upcomingSessions} />
        <LatestEnrollments enrollments={data.latestEnrollments} />
      </div>

      <Panel className="mt-6">
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/admin/coaches" variant="secondary">Manage Coaches</ButtonLink>
          <ButtonLink href="/admin/coaches/new" variant="secondary">Create Coach/Admin</ButtonLink>
        </div>
      </Panel>
    </main>
  );
}
