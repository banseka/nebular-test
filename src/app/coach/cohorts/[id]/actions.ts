"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth/nextauth";
import { updateCohort } from "@/lib/domain/cohorts";
import { updateCohortSchema } from "@/lib/validation/cohorts";

export type UpdateCohortStatusState =
  | { ok: true }
  | { ok: false; error: string }
  | null;

export async function updateCohortStatusAction(
  _prev: UpdateCohortStatusState,
  formData: FormData,
): Promise<UpdateCohortStatusState> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  const parsed = updateCohortSchema.safeParse({
    cohortId: formData.get("cohortId"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return { ok: false, error: first.message };
  }

  try {
    await updateCohort({ id: session.user.id, role: session.user.role }, parsed.data);
    revalidatePath(`/coach/cohorts/${parsed.data.cohortId}/edit`);
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update cohort";
    return { ok: false, error: message };
  }
}
