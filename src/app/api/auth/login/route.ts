import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import {
  PENDING_2FA_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  signPending2FAToken,
  signSessionToken,
} from '@/lib/auth';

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

    // If 2FA is enabled, require 6-digit TOTP verification before issuing full session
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

    // If 2FA is not yet enabled, sign in directly so admin can configure 2FA in Account Settings
    const sessionToken = await signSessionToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      twoFactorVerified: true,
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
      maxAge: 60 * 60 * 12,
      path: '/',
    });

    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 });
  }
}
