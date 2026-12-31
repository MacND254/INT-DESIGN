import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getRequestContext, recordAuditLog } from '@/lib/audit';

export const SESSION_COOKIE_NAME = 'aurelia_admin_session';
export const PENDING_2FA_COOKIE_NAME = 'aurelia_admin_2fa_pending';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 2; // 2 hours max active session
export const SESSION_IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes server-side idle timeout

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

export async function createAdminSession(
  user: {
    id: string;
    email: string;
    name: string;
  },
  req?: Request
): Promise<{ token: string; sid: string }> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_MAX_AGE_SECONDS * 1000);
  const ctx = getRequestContext(req);

  // Revoke previous active sessions to enforce single active session limit
  await prisma.adminSession.updateMany({
    where: { userId: user.id, revokedAt: null },
    data: { revokedAt: now },
  });

  const sessionRecord = await prisma.adminSession.create({
    data: {
      userId: user.id,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      lastActiveAt: now,
      expiresAt,
    },
  });

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { activeSessionId: sessionRecord.id },
  });

  const token = await signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    sid: sessionRecord.id,
    twoFactorVerified: true,
  });

  return { token, sid: sessionRecord.id };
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

export async function validateActiveSession(
  session: AdminSessionPayload,
  options: { touchActivity?: boolean } = {}
): Promise<{ valid: true } | { valid: false; reason: string; status: number }> {
  const now = new Date();
  const record = await prisma.adminSession.findUnique({
    where: { id: session.sid },
    include: { user: { select: { activeSessionId: true } } },
  });

  if (
    !record ||
    record.userId !== session.sub ||
    record.revokedAt !== null ||
    record.user.activeSessionId !== session.sid ||
    record.expiresAt <= now
  ) {
    return {
      valid: false,
      reason: 'Session expired, revoked, or signed in elsewhere.',
      status: 401,
    };
  }

  const idleMs = now.getTime() - record.lastActiveAt.getTime();
  if (idleMs > SESSION_IDLE_TIMEOUT_MS) {
    await prisma.adminSession.update({
      where: { id: record.id },
      data: { revokedAt: now },
    });
    await prisma.adminUser.updateMany({
      where: { id: session.sub, activeSessionId: record.id },
      data: { activeSessionId: null },
    });
    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      action: 'SESSION_IDLE_TIMEOUT',
      targetType: 'AdminSession',
      targetId: record.id,
      metadata: { idleMinutes: Math.round(idleMs / 60000) },
    });
    return {
      valid: false,
      reason: 'Session timed out after 15 minutes of inactivity.',
      status: 401,
    };
  }

  if (options.touchActivity !== false) {
    await prisma.adminSession.update({
      where: { id: record.id },
      data: { lastActiveAt: now },
    });
  }

  return { valid: true };
}

export async function requireAdminApi(): Promise<{ session: AdminSessionPayload } | { error: NextResponse }> {
  const session = await getAdminSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const check = await validateActiveSession(session, { touchActivity: true });
  if (!check.valid) {
    const res = NextResponse.json({ error: check.reason }, { status: check.status });
    res.cookies.delete(SESSION_COOKIE_NAME);
    return { error: res };
  }

  return { session };
}
