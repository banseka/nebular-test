import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    redirect("/signin");
  }

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Welcome, {session.user.name}.</p>
      <ul>
        <li><a href="/admin/coaches">Manage Coaches</a></li>
        <li><a href="/admin/coaches/new">Create Coach</a></li>
      </ul>
    </div>
  );
}
