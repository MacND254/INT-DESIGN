import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi, SESSION_COOKIE_NAME } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const sessions = await prisma.adminSession.findMany({
    where: { userId: auth.session.sub },
    orderBy: { createdAt: 'desc' },
    take: 15,
    select: {
      id: true,
      ipAddress: true,
      userAgent: true,
      lastActiveAt: true,
      expiresAt: true,
      revokedAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    items: sessions.map((s) => ({
      ...s,
      isCurrent: s.id === auth.session.sid,
    })),
  });
}

export async function DELETE(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json().catch(() => ({}));
    const sessionId = body.sessionId ? String(body.sessionId) : null;
    const revokeAll = Boolean(body.revokeAll);
    const now = new Date();

    if (revokeAll) {
      await prisma.adminSession.updateMany({
        where: { userId: auth.session.sub, revokedAt: null },
        data: { revokedAt: now },
      });
      await prisma.adminUser.update({
        where: { id: auth.session.sub },
        data: { activeSessionId: null },
      });
      await recordAuditLog({
        actorId: auth.session.sub,
        actorEmail: auth.session.email,
        action: 'SESSION_REVOKED',
        targetType: 'AdminSession',
        targetId: 'all',
        req,
      });
      const res = NextResponse.json({ success: true, signedOut: true });
      res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }

    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId is required.' }, { status: 400 });
    }

    await prisma.adminSession.updateMany({
      where: { id: sessionId, userId: auth.session.sub, revokedAt: null },
      data: { revokedAt: now },
    });

    const revokingCurrent = sessionId === auth.session.sid;
    if (revokingCurrent) {
      await prisma.adminUser.updateMany({
        where: { id: auth.session.sub, activeSessionId: sessionId },
        data: { activeSessionId: null },
      });
    }

    await recordAuditLog({
      actorId: auth.session.sub,
      actorEmail: auth.session.email,
      action: 'SESSION_REVOKED',
      targetType: 'AdminSession',
      targetId: sessionId,
      req,
    });

    const res = NextResponse.json({ success: true, signedOut: revokingCurrent });
    if (revokingCurrent) {
      res.cookies.delete(SESSION_COOKIE_NAME);
    }
    return res;
  } catch (err) {
    console.error('Revoke session error:', err);
    return NextResponse.json({ error: 'Failed to revoke session.' }, { status: 500 });
  }
}
