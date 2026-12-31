import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import {
  createAdminSession,
  PENDING_2FA_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  signPending2FAToken,
} from '@/lib/auth';
import {
  checkRateLimit,
  formatRetryAfter,
  getClientIp,
  recordRateLimitAttempt,
  resetRateLimit,
} from '@/lib/rate-limit';
import { recordAuditLog } from '@/lib/audit';

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipKey = `login:ip:${ip}`;
    const ipLimit = await checkRateLimit(ipKey, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS);
    if (!ipLimit.allowed) {
      await recordAuditLog({
        action: 'LOGIN_RATE_LIMITED',
        req,
        metadata: { scope: 'ip', retryAfterSeconds: ipLimit.retryAfterSeconds },
      });
      return NextResponse.json(
        {
          error: `Too many login attempts. Please try again in ${formatRetryAfter(ipLimit.retryAfterSeconds)}.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(ipLimit.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const emailKey = `login:email:${email}`;
    const emailLimit = await checkRateLimit(emailKey, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS);
    if (!emailLimit.allowed) {
      await recordAuditLog({
        actorEmail: email,
        action: 'LOGIN_RATE_LIMITED',
        req,
        metadata: { scope: 'email', retryAfterSeconds: emailLimit.retryAfterSeconds },
      });
      return NextResponse.json(
        {
          error: `Too many login attempts. Please try again in ${formatRetryAfter(emailLimit.retryAfterSeconds)}.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(emailLimit.retryAfterSeconds) },
        }
      );
    }

    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (!user) {
      await recordRateLimitAttempt(ipKey, LOGIN_WINDOW_MS);
      await recordRateLimitAttempt(emailKey, LOGIN_WINDOW_MS);
      await recordAuditLog({
        actorEmail: email,
        action: 'LOGIN_FAILED',
        req,
        metadata: { reason: 'user_not_found' },
      });
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      await recordRateLimitAttempt(ipKey, LOGIN_WINDOW_MS);
      await recordRateLimitAttempt(emailKey, LOGIN_WINDOW_MS);
      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: 'LOGIN_FAILED',
        req,
        metadata: { reason: 'invalid_password' },
      });
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    await resetRateLimit(ipKey);
    await resetRateLimit(emailKey);

    // If 2FA is enabled, require 6-digit TOTP or recovery code before issuing full session
    if (user.twoFactorEnabled && user.totpSecret) {
      const pendingToken = await signPending2FAToken({
        sub: user.id,
        email: user.email,
        name: user.name,
      });

      const res = NextResponse.json({
        requires2FA: true,
      });

      res.cookies.set(PENDING_2FA_COOKIE_NAME, pendingToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 600,
        path: '/',
      });

      return res;
    }

    // If 2FA is not yet enabled, sign in directly
    const { token: sessionToken, sid } = await createAdminSession(
      {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      req
    );

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: 'LOGIN_SUCCESS',
      targetType: 'AdminSession',
      targetId: sid,
      req,
      metadata: { twoFactorEnabled: false },
    });

    const res = NextResponse.json({
      requires2FA: false,
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        twoFactorEnabled: false,
      },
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
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 });
  }
}
