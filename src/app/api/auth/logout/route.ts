import { NextResponse } from 'next/server';
import { getAdminSession, PENDING_2FA_COOKIE_NAME, SESSION_COOKIE_NAME } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST() {
  const session = await getAdminSession();
  if (session) {
    await prisma.adminUser.updateMany({
      where: { id: session.sub, activeSessionId: session.sid },
      data: { activeSessionId: null },
    });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  res.cookies.delete(PENDING_2FA_COOKIE_NAME);
  return res;
}
