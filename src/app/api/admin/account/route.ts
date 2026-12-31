import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import {
  createAdminSession,
  requireAdminApi,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const user = await prisma.adminUser.findUnique({
    where: { id: auth.session.sub },
    select: {
      id: true,
      email: true,
      name: true,
      twoFactorEnabled: true,
      recoveryCodes: true,
      updatedAt: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: 'Admin account not found.' }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      twoFactorEnabled: user.twoFactorEnabled,
      recoveryCodesRemaining: user.recoveryCodes.length,
      updatedAt: user.updatedAt,
    },
  });
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const currentPassword = String(body.currentPassword || '');
    const newName = body.name !== undefined ? String(body.name).trim() : undefined;
    const newEmail = body.email !== undefined ? String(body.email).trim().toLowerCase() : undefined;
    const newPassword = body.newPassword !== undefined ? String(body.newPassword) : undefined;

    if (!currentPassword) {
      return NextResponse.json(
        { error: 'Current password is required to update account credentials.' },
        { status: 400 }
      );
    }

    const user = await prisma.adminUser.findUnique({ where: { id: auth.session.sub } });
    if (!user) {
      return NextResponse.json({ error: 'Admin account not found.' }, { status: 404 });
    }

    const validCurrent = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!validCurrent) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 });
    }

    const data: Record<string, unknown> = {};
    const changedFields: string[] = [];

    if (newName !== undefined && newName !== user.name) {
      if (newName.length < 2) {
        return NextResponse.json({ error: 'Name must be at least 2 characters.' }, { status: 400 });
      }
      data.name = newName;
      changedFields.push('name');
    }

    if (newEmail !== undefined && newEmail !== user.email) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
      }
      const existing = await prisma.adminUser.findUnique({ where: { email: newEmail } });
      if (existing && existing.id !== user.id) {
        return NextResponse.json({ error: 'That email address is already in use.' }, { status: 409 });
      }
      data.email = newEmail;
      changedFields.push('email');
    }

    if (newPassword !== undefined && newPassword.length > 0) {
      if (newPassword.length < 8) {
        return NextResponse.json(
          { error: 'New password must be at least 8 characters.' },
          { status: 400 }
        );
      }
      data.passwordHash = await bcrypt.hash(newPassword, 12);
      changedFields.push('password');
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: 'No changes provided.' }, { status: 400 });
    }

    const updated = await prisma.adminUser.update({
      where: { id: user.id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        twoFactorEnabled: true,
        recoveryCodes: true,
      },
    });

    const { token: refreshedToken } = await createAdminSession(
      {
        id: updated.id,
        email: updated.email,
        name: updated.name,
      },
      req
    );

    await recordAuditLog({
      actorId: updated.id,
      actorEmail: updated.email,
      action: 'CREDENTIALS_UPDATED',
      targetType: 'AdminUser',
      targetId: updated.id,
      req,
      metadata: { changedFields },
    });

    const res = NextResponse.json({
      success: true,
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        twoFactorEnabled: updated.twoFactorEnabled,
        recoveryCodesRemaining: updated.recoveryCodes.length,
      },
      message: 'Account credentials updated successfully.',
    });

    res.cookies.set(SESSION_COOKIE_NAME, refreshedToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_MAX_AGE_SECONDS,
      path: '/',
    });

    return res;
  } catch (err) {
    console.error('Update admin account error:', err);
    return NextResponse.json({ error: 'Failed to update account.' }, { status: 500 });
  }
}
