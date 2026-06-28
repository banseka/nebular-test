import { prisma } from "@/lib/db/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { redirect } from "next/navigation";

export default async function CoachesListPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    redirect("/signin");
  }

  const coaches = await prisma.user.findMany({
    where: { role: "COACH" },
    select: { id: true, name: true, email: true },
  });

  return (
    <div>
      <h1>Coaches</h1>
      <a href="/admin/coaches/new">Create Coach</a>
      {coaches.length === 0 ? (
        <p>No coaches yet.</p>
      ) : (
        <ul>
          {coaches.map((c) => (
            <li key={c.id}>{c.name} ({c.email})</li>
          ))}
        </ul>
      )}
    </div>
  );
}
