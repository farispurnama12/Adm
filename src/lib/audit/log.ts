import { prisma } from "@/lib/prisma";

type AuditPayload = {
  actorId?: string;
  action: string;
  targetType: string;
  targetId: string;
  transactionId?: string;
  metadata?: Record<string, unknown>;
};

export async function writeAuditLog(payload: AuditPayload) {
  return prisma.auditLog.create({
    data: {
      actorId: payload.actorId,
      action: payload.action,
      targetType: payload.targetType,
      targetId: payload.targetId,
      transactionId: payload.transactionId,
      metadata: payload.metadata,
    },
  });
}
