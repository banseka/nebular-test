"use server";

import { prisma } from "@/lib/db/prisma";
import { signupSchema } from "@/lib/validation/users";
import { createUser } from "@/lib/domain/users";
import { logAuthEvent } from "@/lib/auth/audit";
import { AuthAction, AuthResult, Role } from "@prisma/client";

export type SignupState =
  | { ok: true; email: string }
  | { ok: false; error: string }
  | null;

export async function signup(_prev: SignupState, formData: FormData): Promise<SignupState> {
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    name: formData.get("name"),
  });

  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return { ok: false, error: first.message };
  }

  const { email, password, name } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, error: "Email already registered" };
  }

  try {
    await createUser({ email, password, name, role: Role.STUDENT });
    await logAuthEvent({
      actorId: null,
      action: AuthAction.SIGNUP,
      result: AuthResult.SUCCESS,
      metadata: { email },
    }).catch(() => {});
  } catch {
    return { ok: false, error: "Failed to create account" };
  }

  return { ok: true, email };
}
