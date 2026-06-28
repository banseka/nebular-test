import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { notFound, redirect } from "next/navigation";
import { getProgramById, requireProgramOwner } from "@/lib/domain/programs";
import EditProgramForm from "./EditProgramForm";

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

  return <EditProgramForm program={program} />;
}
