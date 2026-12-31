import { NextResponse } from 'next/server';
import { getAdminSession, PENDING_2FA_COOKIE_NAME, SESSION_COOKIE_NAME } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (session) {
    const now = new Date();
    await prisma.adminSession.updateMany({
      where: { id: session.sid, userId: session.sub, revokedAt: null },
      data: { revokedAt: now },
    });
    await prisma.adminUser.updateMany({
      where: { id: session.sub, activeSessionId: session.sid },
      data: { activeSessionId: null },
    });
    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: 'LOGOUT',
      targetType: 'AdminSession',
      targetId: session.sid,
      req,
    });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  res.cookies.delete(PENDING_2FA_COOKIE_NAME);
  return res;
}
