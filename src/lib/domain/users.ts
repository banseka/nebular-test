import { AuthAction, AuthResult, Role } from "@prisma/client";
import { requireAdmin } from "@/lib/auth/roles";
import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/auth/passwords";
import { logAuthEvent } from "@/lib/auth/audit";

export function roleForPublicSignup() {
  return Role.STUDENT;
}

export function createPublicSignupUser(input: { role?: Role }) {
  return {
    ...input,
    role: roleForPublicSignup()
  };
}

export async function createUser(input: {
  email: string;
  password: string;
  name: string;
  role: Role;
}) {
  const passwordHash = await hashPassword(input.password);
  return prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name,
      role: input.role,
    },
    select: { id: true, email: true, name: true, role: true },
  });
}

export async function createUserByAdmin(
  actor: { id?: string; role: Role } | null | undefined,
  input: { email: string; password: string; name: string; createAsAdmin: boolean }
) {
  requireAdmin(actor);
  const role = input.createAsAdmin ? Role.ADMIN : Role.COACH;

  const user = await createUser({
    email: input.email,
    password: input.password,
    name: input.name,
    role,
  });

  await logAuthEvent({
    actorId: actor?.id ?? null,
    action: AuthAction.ADMIN_CREATE_USER,
    result: AuthResult.SUCCESS,
    metadata: { createdUserId: user.id, createdRole: role },
  }).catch(() => {});

  return user;
}

export function assertCanCreatePrivilegedAccount(
  actor: { role: Role } | null | undefined,
  requestedRole: Role
) {
  requireAdmin(actor);
  if (requestedRole === Role.STUDENT) {
    return;
  }
}

export async function getAdminCoaches() {
  return prisma.user.findMany({
    where: { role: Role.COACH },
    select: { id: true, name: true, email: true },
    orderBy: { name: "asc" },
  });
}
