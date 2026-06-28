"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { updateProgramSchema } from "@/lib/validation/programs";
import {
  updateProgram,
  publishProgram as publishProgramDomain,
  unpublishProgram as unpublishProgramDomain,
  archiveProgram as archiveProgramDomain,
} from "@/lib/domain/programs";

export type UpdateProgramState =
  | { ok: true; cohortWarning?: boolean }
  | { ok: false; error: string }
  | null;

export async function updateProgramAction(
  _prev: UpdateProgramState,
  formData: FormData,
): Promise<UpdateProgramState> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  const programId = formData.get("programId");
  if (typeof programId !== "string") {
    return { ok: false, error: "Missing programId" };
  }

  const parsed = updateProgramSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    domain: formData.get("domain"),
    targetAudience: formData.get("targetAudience"),
    difficulty: formData.get("difficulty"),
    sessionsCount: formData.get("sessionsCount"),
    recommendedCohortSize: formData.get("recommendedCohortSize"),
    maxCohortSize: formData.get("maxCohortSize"),
    learningOutcomes: formData.getAll("learningOutcomes"),
    status: formData.get("status") || undefined,
  });

  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return { ok: false, error: first.message };
  }

  try {
    const result = await updateProgram(
      { id: session.user.id, role: session.user.role },
      programId,
      parsed.data,
    );
    return {
      ok: true,
      cohortWarning: result.oldSessionsCount !== parsed.data.sessionsCount ? true : undefined,
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to update program";
    return { ok: false, error: message };
  }
}

export type PublishProgramState =
  | { ok: true }
  | { ok: false; error: string }
  | null;

export async function publishProgramAction(
  _prev: PublishProgramState,
  formData: FormData,
): Promise<PublishProgramState> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  const programId = formData.get("programId");
  if (typeof programId !== "string") {
    return { ok: false, error: "Missing programId" };
  }

  try {
    await publishProgramDomain(
      { id: session.user.id, role: session.user.role },
      programId,
    );
    return { ok: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to publish program";
    return { ok: false, error: message };
  }
}

export async function unpublishProgramAction(
  _prev: PublishProgramState,
  formData: FormData,
): Promise<PublishProgramState> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  const programId = formData.get("programId");
  if (typeof programId !== "string") {
    return { ok: false, error: "Missing programId" };
  }

  try {
    await unpublishProgramDomain(
      { id: session.user.id, role: session.user.role },
      programId,
    );
    return { ok: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to unpublish program";
    return { ok: false, error: message };
  }
}

export async function archiveProgramAction(
  _prev: PublishProgramState,
  formData: FormData,
): Promise<PublishProgramState> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  const programId = formData.get("programId");
  if (typeof programId !== "string") {
    return { ok: false, error: "Missing programId" };
  }

  try {
    await archiveProgramDomain(
      { id: session.user.id, role: session.user.role },
      programId,
    );
    return { ok: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to archive program";
    return { ok: false, error: message };
  }
}
