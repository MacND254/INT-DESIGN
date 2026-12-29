import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { prisma } from '@/lib/prisma';
import { PENDING_2FA_COOKIE_NAME, signPending2FAToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    let totpSecret = user.totpSecret;
    let qrCodeDataUrl: string | undefined;
    let manualKey: string | undefined;

    if (!user.twoFactorEnabled || !totpSecret) {
      if (!totpSecret) {
        totpSecret = authenticator.generateSecret();
        await prisma.adminUser.update({
          where: { id: user.id },
          data: { totpSecret },
        });
      }
      const otpAuthUrl = authenticator.keyuri(user.email, 'Aurelia Interiors Admin', totpSecret);
      qrCodeDataUrl = await QRCode.toDataURL(otpAuthUrl);
      manualKey = totpSecret;
    }

    const pendingToken = await signPending2FAToken({
      sub: user.id,
      email: user.email,
      name: user.name,
    });

    const res = NextResponse.json({
      requires2FA: true,
      twoFactorSetupRequired: !user.twoFactorEnabled,
      qrCodeDataUrl,
      manualKey,
    });

    res.cookies.set(PENDING_2FA_COOKIE_NAME, pendingToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600,
      path: '/',
    });

    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 });
  }
}
