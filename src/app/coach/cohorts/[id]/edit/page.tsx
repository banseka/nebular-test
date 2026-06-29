import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/nextauth";
import { getCohortById, requireCohortOwner } from "@/lib/domain/cohorts";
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

  return <EditCohortSessionsForm cohort={cohort} />;
}
