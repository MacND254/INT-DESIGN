import { NextResponse } from 'next/server';
import { authenticator } from 'otplib';
import { prisma } from '@/lib/prisma';
import { decryptSecret } from '@/lib/crypto';
import {
  createAdminSession,
  getPending2FASession,
  PENDING_2FA_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from '@/lib/auth';
import {
  checkRateLimit,
  formatRetryAfter,
  getClientIp,
  recordRateLimitAttempt,
  resetRateLimit,
} from '@/lib/rate-limit';

const VERIFY_2FA_MAX_ATTEMPTS = 5;
const VERIFY_2FA_WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const pending = await getPending2FASession();
    if (!pending) {
      return NextResponse.json(
        { error: 'Login session expired. Please sign in with your password again.' },
        { status: 401 }
      );
    }

    const rateKey = `2fa:${ip}:${pending.sub}`;
    const limit = checkRateLimit(rateKey, VERIFY_2FA_MAX_ATTEMPTS, VERIFY_2FA_WINDOW_MS);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many verification attempts. Please try again in ${formatRetryAfter(limit.retryAfterSeconds)}.` },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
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

    const totpSecret = user.totpSecret.includes(':')
      ? decryptSecret(user.totpSecret)
      : user.totpSecret;
    const isValid = authenticator.verify({ token: code, secret: totpSecret });
    if (!isValid) {
      recordRateLimitAttempt(rateKey, VERIFY_2FA_WINDOW_MS);
      return NextResponse.json({ error: 'Invalid authenticator code. Please try again.' }, { status: 401 });
    }

    resetRateLimit(rateKey);

    if (!user.twoFactorEnabled) {
      await prisma.adminUser.update({
        where: { id: user.id },
        data: { twoFactorEnabled: true },
      });
    }

    const { token: sessionToken } = await createAdminSession({
      id: user.id,
      email: user.email,
      name: user.name,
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
      maxAge: SESSION_MAX_AGE_SECONDS,
      path: '/',
    });

    return res;
  } catch (err) {
    console.error('2FA verification error:', err);
    return NextResponse.json({ error: '2FA verification failed.' }, { status: 500 });
  }
}
