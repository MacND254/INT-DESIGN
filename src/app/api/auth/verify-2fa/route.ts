import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { authenticator } from 'otplib';
import { prisma } from '@/lib/prisma';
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
import { decryptSecret, encryptSecret, isEncryptedSecret } from '@/lib/crypto';
import { recordAuditLog } from '@/lib/audit';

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
    const limit = await checkRateLimit(rateKey, VERIFY_2FA_MAX_ATTEMPTS, VERIFY_2FA_WINDOW_MS);
    if (!limit.allowed) {
      await recordAuditLog({
        actorId: pending.sub,
        actorEmail: pending.email,
        action: '2FA_FAILED',
        req,
        metadata: { reason: 'rate_limited', retryAfterSeconds: limit.retryAfterSeconds },
      });
      return NextResponse.json(
        {
          error: `Too many verification attempts. Please try again in ${formatRetryAfter(limit.retryAfterSeconds)}.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const rawInput = String(body.code || '').trim();
    const numericCode = rawInput.replace(/\s+/g, '');

    const user = await prisma.adminUser.findUnique({ where: { id: pending.sub } });
    if (!user || !user.totpSecret) {
      return NextResponse.json({ error: '2FA is not configured for this account.' }, { status: 400 });
    }

    let verified = false;
    let usedRecoveryCode = false;

    if (/^\d{6}$/.test(numericCode)) {
      const secretIsEncrypted = isEncryptedSecret(user.totpSecret);
      const totpSecret = secretIsEncrypted ? decryptSecret(user.totpSecret) : user.totpSecret;
      if (!totpSecret) {
        return NextResponse.json({ error: 'Unable to decrypt 2FA configuration.' }, { status: 500 });
      }

      verified = authenticator.verify({ token: numericCode, secret: totpSecret });

      // Automatically upgrade any legacy plaintext TOTP secret to encrypted storage
      if (verified && !secretIsEncrypted) {
        await prisma.adminUser.update({
          where: { id: user.id },
          data: { totpSecret: encryptSecret(totpSecret) },
        });
      }
    } else {
      // Check one-time recovery codes (e.g. XXXX-XXXX)
      const normalizedRecovery = rawInput.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (normalizedRecovery.length >= 8 && user.recoveryCodes.length > 0) {
        for (let i = 0; i < user.recoveryCodes.length; i++) {
          const matches = await bcrypt.compare(normalizedRecovery, user.recoveryCodes[i]);
          if (matches) {
            verified = true;
            usedRecoveryCode = true;
            const remaining = user.recoveryCodes.filter((_, idx) => idx !== i);
            await prisma.adminUser.update({
              where: { id: user.id },
              data: { recoveryCodes: remaining },
            });
            break;
          }
        }
      }
    }

    if (!verified) {
      await recordRateLimitAttempt(rateKey, VERIFY_2FA_WINDOW_MS);
      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: '2FA_FAILED',
        req,
        metadata: { reason: 'invalid_code' },
      });
      return NextResponse.json(
        { error: 'Invalid authenticator or recovery code. Please try again.' },
        { status: 401 }
      );
    }

    await resetRateLimit(rateKey);

    if (!user.twoFactorEnabled) {
      await prisma.adminUser.update({
        where: { id: user.id },
        data: { twoFactorEnabled: true },
      });
    }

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
      action: usedRecoveryCode ? '2FA_RECOVERY_USED' : '2FA_SUCCESS',
      targetType: 'AdminSession',
      targetId: sid,
      req,
    });

    const res = NextResponse.json({
      success: true,
      usedRecoveryCode,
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
