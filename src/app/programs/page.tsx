import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { redirect } from "next/navigation";

export default async function ProgramsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "STUDENT") {
    redirect("/auth/signin");
  }

  return (
    <div>
      <h1>Programs</h1>
      <p>Welcome, {session.user.name}. Browse available programs.</p>
    </div>
  );
}
