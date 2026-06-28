import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { redirect } from "next/navigation";

export default async function CoachProgramsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "COACH") {
    redirect("/auth/signin");
  }

  return (
    <div>
      <h1>Coach Dashboard</h1>
      <p>Welcome, {session.user.name}. Manage your programs.</p>
    </div>
  );
}
