"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth/nextauth";
import { autoScheduleSessions, getCohortById, requireCohortOwner, updateSessions } from "@/lib/domain/cohorts";
import { updateSessionsSchema } from "@/lib/validation/cohorts";

export type UpdateSessionsState =
  | { ok: true }
  | { ok: false; error: string }
  | null;

export async function updateSessionsAction(
  _prev: UpdateSessionsState,
  formData: FormData,
): Promise<UpdateSessionsState> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  let sessions: unknown;
  try {
    sessions = JSON.parse(String(formData.get("sessions") ?? "[]"));
  } catch {
    return { ok: false, error: "Invalid session payload" };
  }

  const parsed = updateSessionsSchema.safeParse({
    cohortId: formData.get("cohortId"),
    sessions,
  });

  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return { ok: false, error: first.message };
  }

  try {
    await updateSessions(
      { id: session.user.id, role: session.user.role },
      parsed.data.cohortId,
      parsed.data.sessions,
    );
    revalidatePath(`/coach/cohorts/${parsed.data.cohortId}/edit`);
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update sessions";
    return { ok: false, error: message };
  }
}

export type AutoScheduleState =
  | { ok: true; proposals: Array<{ order: number; dateTime: string }> }
  | { ok: false; error: string };

export async function autoScheduleAction(cohortId: string): Promise<AutoScheduleState> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  try {
    await requireCohortOwner(cohortId, session.user.id);
    const cohort = await getCohortById(cohortId);
    if (!cohort) {
      return { ok: false, error: "Cohort not found" };
    }

    const proposals = autoScheduleSessions({
      startDate: cohort.startDate,
      endDate: cohort.endDate,
      sessions: cohort.sessions.map((cohortSession) => ({ order: cohortSession.order })),
    }).map((proposal) => ({
      order: proposal.order,
      dateTime: proposal.dateTime.toISOString(),
    }));

    return { ok: true, proposals };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to auto-schedule sessions";
    return { ok: false, error: message };
  }
}
