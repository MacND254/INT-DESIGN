import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { decryptSecret, encryptSecret, isEncryptedSecret } from '@/lib/crypto';
import { recordAuditLog } from '@/lib/audit';

async function generateRecoveryCodes(): Promise<{ plaintext: string[]; hashed: string[] }> {
  const plaintext: string[] = [];
  const hashed: string[] = [];
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  for (let i = 0; i < 8; i++) {
    let raw = '';
    const bytes = crypto.randomBytes(8);
    for (let j = 0; j < 8; j++) {
      raw += alphabet[bytes[j] % alphabet.length];
    }
    const formatted = `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
    plaintext.push(formatted);
    hashed.push(await bcrypt.hash(raw, 10));
  }

  return { plaintext, hashed };
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const action = String(body.action || '');

    const user = await prisma.adminUser.findUnique({ where: { id: auth.session.sub } });
    if (!user) {
      return NextResponse.json({ error: 'Admin account not found.' }, { status: 404 });
    }

    if (action === 'setup') {
      const secret = authenticator.generateSecret();
      await prisma.adminUser.update({
        where: { id: user.id },
        data: { totpSecret: encryptSecret(secret), twoFactorEnabled: false },
      });

      const otpAuthUrl = authenticator.keyuri(user.email, 'Aurelia Interiors Admin', secret);
      const qrCodeDataUrl = await QRCode.toDataURL(otpAuthUrl);

      return NextResponse.json({
        qrCodeDataUrl,
        manualKey: secret,
      });
    }

    if (action === 'enable') {
      const code = String(body.code || '').replace(/\s+/g, '');
      if (!/^\d{6}$/.test(code)) {
        return NextResponse.json({ error: 'Enter a valid 6-digit authenticator code.' }, { status: 400 });
      }
      if (!user.totpSecret) {
        return NextResponse.json({ error: 'Please generate a 2FA QR code first.' }, { status: 400 });
      }

      const secretIsEncrypted = isEncryptedSecret(user.totpSecret);
      const totpSecret = secretIsEncrypted ? decryptSecret(user.totpSecret) : user.totpSecret;
      const valid = authenticator.verify({ token: code, secret: totpSecret });
      if (!valid) {
        return NextResponse.json({ error: 'Invalid 6-digit code. Please try again.' }, { status: 401 });
      }

      const { plaintext, hashed } = await generateRecoveryCodes();

      await prisma.adminUser.update({
        where: { id: user.id },
        data: {
          twoFactorEnabled: true,
          totpSecret: secretIsEncrypted ? user.totpSecret : encryptSecret(totpSecret),
          recoveryCodes: hashed,
        },
      });

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: '2FA_ENABLED',
        req,
      });

      return NextResponse.json({
        success: true,
        twoFactorEnabled: true,
        recoveryCodes: plaintext,
        recoveryCodesRemaining: hashed.length,
        message: 'Two-Factor Authentication enabled. Save your one-time recovery codes securely.',
      });
    }

    if (action === 'regenerate-recovery') {
      if (!user.twoFactorEnabled) {
        return NextResponse.json({ error: 'Enable 2FA before generating recovery codes.' }, { status: 400 });
      }
      const currentPassword = String(body.currentPassword || '');
      const validPassword = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!validPassword) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 });
      }

      const { plaintext, hashed } = await generateRecoveryCodes();
      await prisma.adminUser.update({
        where: { id: user.id },
        data: { recoveryCodes: hashed },
      });

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: '2FA_RECOVERY_REGENERATED',
        req,
      });

      return NextResponse.json({
        success: true,
        recoveryCodes: plaintext,
        recoveryCodesRemaining: hashed.length,
        message: 'New 2FA recovery codes generated. Previous codes are now invalid.',
      });
    }

    if (action === 'disable') {
      const currentPassword = String(body.currentPassword || '');
      if (!currentPassword) {
        return NextResponse.json({ error: 'Current password is required to disable 2FA.' }, { status: 400 });
      }
      const validPassword = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!validPassword) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 });
      }

      await prisma.adminUser.update({
        where: { id: user.id },
        data: { twoFactorEnabled: false, totpSecret: null, recoveryCodes: [] },
      });

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: '2FA_DISABLED',
        req,
      });

      return NextResponse.json({
        success: true,
        twoFactorEnabled: false,
        recoveryCodesRemaining: 0,
        message: 'Two-Factor Authentication has been disabled.',
      });
    }

    return NextResponse.json({ error: 'Invalid 2FA action.' }, { status: 400 });
  } catch (err) {
    console.error('2FA management error:', err);
    return NextResponse.json({ error: 'Failed to update 2FA settings.' }, { status: 500 });
  }
}
