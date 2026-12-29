import { NextResponse } from 'next/server';
import { authenticator } from 'otplib';
import { prisma } from '@/lib/prisma';
import {
  getPending2FASession,
  PENDING_2FA_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const pending = await getPending2FASession();
    if (!pending) {
      return NextResponse.json(
        { error: 'Login session expired. Please sign in with your password again.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const code = String(body.code || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: 'Please enter a valid 6-digit authenticator code.' }, { status: 400 });
    }

    const user = await prisma.adminUser.findUnique({ where: { id: pending.sub } });
    if (!user || !user.totpSecret) {
      return NextResponse.json({ error: '2FA is not configured for this account.' }, { status: 400 });
    }

    const isValid = authenticator.verify({ token: code, secret: user.totpSecret });
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid authenticator code. Please try again.' }, { status: 401 });
    }

    if (!user.twoFactorEnabled) {
      await prisma.adminUser.update({
        where: { id: user.id },
        data: { twoFactorEnabled: true },
      });
    }

    const sessionToken = await signSessionToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      twoFactorVerified: true,
    });

    const res = NextResponse.json({
      success: true,
      user: { id: user.id, email: user.email, name: user.name },
    });

    res.cookies.delete(PENDING_2FA_COOKIE_NAME);
    res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 12,
      path: '/',
    });

    return res;
  } catch (err) {
    console.error('2FA verification error:', err);
    return NextResponse.json({ error: '2FA verification failed.' }, { status: 500 });
  }
}
