"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { createProgramSchema } from "@/lib/validation/programs";
import { createProgram } from "@/lib/domain/programs";

export type CreateProgramState =
  | { ok: true; program: { id: string } }
  | { ok: false; error: string }
  | null;

export async function createProgramAction(
  _prev: CreateProgramState,
  formData: FormData,
): Promise<CreateProgramState> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  const parsed = createProgramSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    domain: formData.get("domain"),
    targetAudience: formData.get("targetAudience"),
    difficulty: formData.get("difficulty"),
    sessionsCount: formData.get("sessionsCount"),
    recommendedCohortSize: formData.get("recommendedCohortSize"),
    maxCohortSize: formData.get("maxCohortSize"),
    learningOutcomes: formData.getAll("learningOutcomes"),
  });

  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return { ok: false, error: first.message };
  }

  try {
    const program = await createProgram(
      { id: session.user.id, role: session.user.role },
      parsed.data,
    );
    return { ok: true, program: { id: program.id } };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to create program";
    return { ok: false, error: message };
  }
}
