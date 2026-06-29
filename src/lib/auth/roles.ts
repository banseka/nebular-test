import { Role } from "@prisma/client";
import { AuthorizationError } from "@/lib/domain/errors";

export { Role };

export function requireRole(
  actor: { role: Role } | null | undefined,
  allowed: readonly Role[]
) {
  if (!actor || !allowed.includes(actor.role)) {
    throw new AuthorizationError();
  }
}

export function requireAdmin(actor: { role: Role } | null | undefined) {
  requireRole(actor, [Role.ADMIN]);
}

export function requireStudent(actor: { role: Role } | null | undefined) {
  requireRole(actor, [Role.STUDENT]);
}

export function isPrivilegedRole(role: Role) {
  return role === Role.ADMIN || role === Role.COACH;
}
