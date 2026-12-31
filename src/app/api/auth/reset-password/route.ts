import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  checkRateLimit,
  formatRetryAfter,
  getClientIp,
  recordRateLimitAttempt,
  resetRateLimit,
} from '@/lib/rate-limit';
import { recordAuditLog } from '@/lib/audit';

const RESET_VERIFY_MAX_ATTEMPTS = 5;
const RESET_VERIFY_WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rateKey = `pwreset:confirm:${ip}`;
    const limit = await checkRateLimit(rateKey, RESET_VERIFY_MAX_ATTEMPTS, RESET_VERIFY_WINDOW_MS);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Too many reset attempts. Please try again in ${formatRetryAfter(limit.retryAfterSeconds)}.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const rawToken = String(body.token || '').trim();
    const newPassword = String(body.newPassword || '');

    if (!rawToken || newPassword.length < 8) {
      return NextResponse.json(
        { error: 'A valid reset token and a new password of at least 8 characters are required.' },
        { status: 400 }
      );
    }

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    const now = new Date();
    if (!record || record.usedAt !== null || record.expiresAt <= now) {
      await recordRateLimitAttempt(rateKey, RESET_VERIFY_WINDOW_MS);
      return NextResponse.json(
        { error: 'Invalid or expired password reset token.' },
        { status: 400 }
      );
    }

    await resetRateLimit(rateKey);
    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: record.userId },
        data: { passwordHash, activeSessionId: null },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: now },
      }),
      prisma.adminSession.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: now },
      }),
    ]);

    await recordAuditLog({
      actorId: record.user.id,
      actorEmail: record.user.email,
      action: 'PASSWORD_RESET_COMPLETED',
      req,
    });

    return NextResponse.json({
      success: true,
      message: 'Password has been reset and all prior sessions revoked. You may now sign in.',
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return NextResponse.json({ error: 'Failed to reset password.' }, { status: 500 });
  }
}
