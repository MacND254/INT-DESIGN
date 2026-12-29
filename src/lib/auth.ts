import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const SESSION_COOKIE_NAME = 'aurelia_admin_session';
export const PENDING_2FA_COOKIE_NAME = 'aurelia_admin_2fa_pending';

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || 'aurelia-dev-jwt-secret-replace-in-production';
  return new TextEncoder().encode(secret);
}

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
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
    .setExpirationTime('12h')
    .sign(getJwtSecret());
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
    if (!payload.sub || !payload.twoFactorVerified) return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email || ''),
      name: String(payload.name || ''),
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
  return { session };
}
