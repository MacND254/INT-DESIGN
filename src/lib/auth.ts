import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const SESSION_COOKIE_NAME = 'aurelia_admin_session';
export const PENDING_2FA_COOKIE_NAME = 'aurelia_admin_2fa_pending';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 2; // 2 hours max active session

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters.');
  }
  return new TextEncoder().encode(secret);
}

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  sid: string;
  twoFactorVerified: boolean;
}

export interface Pending2FAPayload {
  sub: string;
  email: string;
  name: string;
  purpose: '2fa-pending';
}

export async function signSessionToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('2h')
    .sign(getJwtSecret());
}

export async function createAdminSession(user: {
  id: string;
  email: string;
  name: string;
}): Promise<{ token: string; sid: string }> {
  const sid = crypto.randomUUID();
  await prisma.adminUser.update({
    where: { id: user.id },
    data: { activeSessionId: sid },
  });
  const token = await signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    sid,
    twoFactorVerified: true,
  });
  return { token, sid };
}

export async function signPending2FAToken(payload: Omit<Pending2FAPayload, 'purpose'>): Promise<string> {
  return new SignJWT({ ...payload, purpose: '2fa-pending' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || !payload.twoFactorVerified || !payload.sid) return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email || ''),
      name: String(payload.name || ''),
      sid: String(payload.sid),
      twoFactorVerified: Boolean(payload.twoFactorVerified),
    };
  } catch {
    return null;
  }
}

export async function verifyPending2FAToken(token: string): Promise<Pending2FAPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || payload.purpose !== '2fa-pending') return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email || ''),
      name: String(payload.name || ''),
      purpose: '2fa-pending',
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getPending2FASession(): Promise<Pending2FAPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(PENDING_2FA_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyPending2FAToken(token);
}

export async function requireAdminApi(): Promise<{ session: AdminSessionPayload } | { error: NextResponse }> {
  const session = await getAdminSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: session.sub },
    select: { activeSessionId: true },
  });

  if (!user || !user.activeSessionId || user.activeSessionId !== session.sid) {
    const res = NextResponse.json(
      { error: 'Session expired or signed in elsewhere.' },
      { status: 401 }
    );
    res.cookies.delete(SESSION_COOKIE_NAME);
    return { error: res };
  }

  return { session };
}
