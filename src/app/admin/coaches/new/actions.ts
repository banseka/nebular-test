"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/nextauth";
import { adminCreateUserSchema } from "@/lib/validation/users";
import { createUserByAdmin } from "@/lib/domain/users";

export type AdminCreateCoachState =
  | { ok: true; userId: string }
  | { ok: false; error: string }
  | null;

export async function adminCreateCoach(
  _prev: AdminCreateCoachState,
  formData: FormData,
): Promise<AdminCreateCoachState> {
  const session = await getServerSession(authOptions);
  if (!session) {
    return { ok: false, error: "Not authenticated" };
  }

  const parsed = adminCreateUserSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    name: formData.get("name"),
    createAsAdmin: formData.get("createAsAdmin") === "true",
  });

  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return { ok: false, error: first.message };
  }

  try {
    const user = await createUserByAdmin(
      { id: session.user.id, role: session.user.role },
      parsed.data,
    );
    return { ok: true, userId: user.id };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to create user";
    return { ok: false, error: message };
  }
}
