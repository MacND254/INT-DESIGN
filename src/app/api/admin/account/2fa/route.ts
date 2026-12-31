import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { decryptSecret, encryptSecret } from '@/lib/crypto';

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

      const totpSecret = user.totpSecret.includes(':')
        ? decryptSecret(user.totpSecret)
        : user.totpSecret;
      const valid = authenticator.verify({ token: code, secret: totpSecret });
      if (!valid) {
        return NextResponse.json({ error: 'Invalid 6-digit code. Please try again.' }, { status: 401 });
      }

      await prisma.adminUser.update({
        where: { id: user.id },
        data: { twoFactorEnabled: true },
      });

      return NextResponse.json({
        success: true,
        twoFactorEnabled: true,
        message: 'Two-Factor Authentication is now enabled.',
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
        data: { twoFactorEnabled: false, totpSecret: null },
      });

      return NextResponse.json({
        success: true,
        twoFactorEnabled: false,
        message: 'Two-Factor Authentication has been disabled.',
      });
    }

    return NextResponse.json({ error: 'Invalid 2FA action.' }, { status: 400 });
  } catch (err) {
    console.error('2FA management error:', err);
    return NextResponse.json({ error: 'Failed to update 2FA settings.' }, { status: 500 });
  }
}
