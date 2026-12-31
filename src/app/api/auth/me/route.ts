import { NextResponse } from 'next/server';
import { getAdminSession, SESSION_COOKIE_NAME, validateActiveSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  // Heartbeat check does not extend idle timeout so server-side 15m inactivity is strictly enforced
  const check = await validateActiveSession(session, { touchActivity: false });
  if (!check.valid) {
    const res = NextResponse.json(
      { authenticated: false, error: check.reason },
      { status: 401 }
    );
    res.cookies.delete(SESSION_COOKIE_NAME);
    return res;
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: session.sub },
    select: {
      id: true,
      email: true,
      name: true,
      twoFactorEnabled: true,
    },
  });

  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user,
  });
}
