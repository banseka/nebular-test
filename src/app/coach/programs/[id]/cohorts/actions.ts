"use server";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/nextauth";
import { createCohort } from "@/lib/domain/cohorts";
import { createCohortSchema } from "@/lib/validation/cohorts";

export type CreateCohortState =
  | { ok: false; error: string }
  | null;

export async function createCohortAction(
  _prev: CreateCohortState,
  formData: FormData,
): Promise<CreateCohortState> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  if (formData.has("sessions")) {
    return { ok: false, error: "Session payload is not accepted during cohort creation" };
  }

  const parsed = createCohortSchema.safeParse({
    programId: formData.get("programId"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    maxParticipants: formData.get("maxParticipants"),
  });

  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return { ok: false, error: first.message };
  }

  try {
    const cohort = await createCohort(
      { id: session.user.id, role: session.user.role },
      parsed.data,
    );
    redirect(`/coach/cohorts/${cohort.id}/edit`);
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    const message = error instanceof Error ? error.message : "Failed to create cohort";
    return { ok: false, error: message };
  }
}

function isRedirectError(error: unknown) {
  return error instanceof Error && error.message === "NEXT_REDIRECT";
}
