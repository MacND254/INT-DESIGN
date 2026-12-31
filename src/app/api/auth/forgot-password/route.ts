import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendStudioEmail } from '@/lib/mailer';
import {
  checkRateLimit,
  formatRetryAfter,
  getClientIp,
  recordRateLimitAttempt,
} from '@/lib/rate-limit';
import { recordAuditLog } from '@/lib/audit';

const RESET_MAX_ATTEMPTS = 3;
const RESET_WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipKey = `pwreset:ip:${ip}`;
    const limit = await checkRateLimit(ipKey, RESET_MAX_ATTEMPTS, RESET_WINDOW_MS);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Too many password reset requests. Please try again in ${formatRetryAfter(limit.retryAfterSeconds)}.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    await recordRateLimitAttempt(ipKey, RESET_WINDOW_MS);

    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

      await prisma.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      });

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });

      const origin =
        req.headers.get('origin') ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        'https://aurelia-design.vercel.app';
      const resetUrl = `${origin.replace(/\/$/, '')}/admin/login?resetToken=${rawToken}`;

      await sendStudioEmail({
        to: user.email,
        subject: 'Aurelia Studio Portal — Password Reset Request',
        text: `A password reset was requested for your Aurelia Studio account.\n\nUse the link below within 30 minutes to set a new password:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 24px; background: #0A0A0A; color: #FFFFFF; border-radius: 12px;">
            <h2 style="color: #D4AF37; margin-top: 0;">Password Reset Request</h2>
            <p style="color: #D4D4D8; font-size: 14px; line-height: 1.6;">
              A password reset was requested for your Aurelia Studio Portal account. Click below within 30 minutes to set a new password:
            </p>
            <p style="margin: 24px 0;">
              <a href="${resetUrl}" style="display: inline-block; padding: 12px 20px; background: #D4AF37; color: #0A0A0A; text-decoration: none; font-weight: bold; border-radius: 8px;">
                Reset Password
              </a>
            </p>
            <p style="color: #A1A1AA; font-size: 12px;">
              If you did not request this reset, please ignore this email.
            </p>
          </div>
        `,
      }).catch((err) => {
        console.warn('Password reset email could not be sent:', err);
      });

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: 'PASSWORD_RESET_REQUESTED',
        req,
      });
    }

    // Always return a generic response to prevent account enumeration
    return NextResponse.json({
      success: true,
      message:
        'If an account matches that email and SMTP is configured, a password reset link has been sent (valid for 30 minutes).',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: 'Failed to process password reset request.' }, { status: 500 });
  }
}
