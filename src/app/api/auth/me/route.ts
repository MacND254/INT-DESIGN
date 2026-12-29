import { NextResponse } from 'next/server';
import { getAdminSession, SESSION_COOKIE_NAME } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: session.sub },
    select: {
      id: true,
      email: true,
      name: true,
      twoFactorEnabled: true,
      activeSessionId: true,
    },
  });

  if (!user || !user.activeSessionId || user.activeSessionId !== session.sid) {
    const res = NextResponse.json(
      { authenticated: false, error: 'Session expired or signed in elsewhere.' },
      { status: 401 }
    );
    res.cookies.delete(SESSION_COOKIE_NAME);
    return res;
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      twoFactorEnabled: user.twoFactorEnabled,
    },
  });
}
