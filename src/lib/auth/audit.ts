import { AuthAction, AuthResult, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

type LogAuthEventInput = {
  actorId: string | null;
  action: AuthAction;
  result: AuthResult;
  metadata?: Record<string, unknown>;
};

export async function logAuthEvent(input: LogAuthEventInput) {
  const data: Prisma.AuditLogCreateInput = {
    action: input.action,
    result: input.result,
    metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
  };

  if (input.actorId) {
    data.actor = { connect: { id: input.actorId } };
  }

  await prisma.auditLog.create({ data });
}
