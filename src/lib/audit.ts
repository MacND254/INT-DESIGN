import { prisma } from './prisma';

export type AuditAction =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOGIN_RATE_LIMITED'
  | 'LOGOUT'
  | '2FA_SUCCESS'
  | '2FA_FAILED'
  | '2FA_ENABLED'
  | '2FA_DISABLED'
  | '2FA_RECOVERY_USED'
  | '2FA_RECOVERY_REGENERATED'
  | 'PASSWORD_RESET_REQUESTED'
  | 'PASSWORD_RESET_COMPLETED'
  | 'CREDENTIALS_UPDATED'
  | 'SESSION_REVOKED'
  | 'SESSION_IDLE_TIMEOUT'
  | 'DOC_LINK_ACCESSED'
  | 'DOC_LINK_DENIED'
  | 'DOC_LINK_UPDATED'
  | 'DOC_SHARED_EMAIL'
  | 'DOC_SHARED_WHATSAPP'
  | 'SECRETS_ROTATED';

export function getRequestContext(req?: Request): { ipAddress: string; userAgent: string } {
  if (!req) return { ipAddress: 'unknown', userAgent: 'unknown' };
  const forwarded = req.headers.get('x-forwarded-for');
  const ipAddress =
    (forwarded ? forwarded.split(',')[0]?.trim() : '') ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown';
  const userAgent = (req.headers.get('user-agent') || 'unknown').slice(0, 240);
  return { ipAddress, userAgent };
}

export async function recordAuditLog(params: {
  actorId?: string | null;
  actorEmail?: string | null;
  action: AuditAction;
  targetType?: string | null;
  targetId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
  req?: Request;
}): Promise<void> {
  try {
    const ctx = params.req ? getRequestContext(params.req) : null;
    await prisma.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        actorEmail: params.actorEmail ?? null,
        action: params.action,
        targetType: params.targetType ?? null,
        targetId: params.targetId ?? null,
        ipAddress: params.ipAddress ?? ctx?.ipAddress ?? null,
        userAgent: params.userAgent ?? ctx?.userAgent ?? null,
        metadata: params.metadata ? JSON.stringify(params.metadata).slice(0, 2000) : null,
      },
    });
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}
