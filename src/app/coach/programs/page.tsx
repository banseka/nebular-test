import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { redirect } from "next/navigation";
import { getCoachPrograms } from "@/lib/domain/programs";

export default async function CoachProgramsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "COACH") {
    redirect("/auth/signin");
  }

  const programs = await getCoachPrograms(session.user.id);

  return (
    <div>
      <h1>My Programs</h1>
      <p><a href="/coach/programs/new">Create New Program</a></p>

      {programs.length === 0 ? (
        <p>You haven&apos;t created any programs yet.</p>
      ) : (
        <ul>
          {programs.map((p) => (
            <li key={p.id}>
              <a href={`/coach/programs/${p.id}`}>{p.title}</a>
              <span> &mdash; {p.domain} &mdash; {p.status} &mdash; {p._count.cohorts} cohort(s)</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
