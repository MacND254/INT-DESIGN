import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { encryptSecret, isEncryptedSecret, rotateEncryptedSecret } from '@/lib/crypto';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    let totpMigrated = 0;
    let settingsRotated = 0;

    const admins = await prisma.adminUser.findMany({
      select: { id: true, totpSecret: true },
    });

    for (const admin of admins) {
      if (!admin.totpSecret) continue;
      if (!isEncryptedSecret(admin.totpSecret)) {
        await prisma.adminUser.update({
          where: { id: admin.id },
          data: { totpSecret: encryptSecret(admin.totpSecret) },
        });
        totpMigrated += 1;
      } else {
        const res = rotateEncryptedSecret(admin.totpSecret);
        if (res.rotated) {
          await prisma.adminUser.update({
            where: { id: admin.id },
            data: { totpSecret: res.value },
          });
          totpMigrated += 1;
        }
      }
    }

    const settings = await prisma.studioSettings.findUnique({ where: { id: 'default' } });
    if (settings) {
      const updates: Record<string, string> = {};
      const encFields = [
        'smtpPassEncrypted',
        'tiktokAccessTokenEnc',
        'instagramAccessTokenEnc',
        'facebookAccessTokenEnc',
      ] as const;

      for (const field of encFields) {
        const current = settings[field];
        if (!current) continue;
        const rotated = rotateEncryptedSecret(current);
        if (rotated.rotated) {
          updates[field] = rotated.value;
          settingsRotated += 1;
        }
      }

      if (Object.keys(updates).length > 0) {
        await prisma.studioSettings.update({
          where: { id: 'default' },
          data: updates,
        });
      }
    }

    await recordAuditLog({
      actorId: auth.session.sub,
      actorEmail: auth.session.email,
      action: 'SECRETS_ROTATED',
      req,
      metadata: { totpMigrated, settingsRotated },
    });

    return NextResponse.json({
      success: true,
      totpMigrated,
      settingsRotated,
      message: `Encrypted/rotated ${totpMigrated} TOTP secret(s) and ${settingsRotated} gateway/social secret(s) under the active ENCRYPTION_KEY.`,
    });
  } catch (err) {
    console.error('Rotate secrets error:', err);
    return NextResponse.json({ error: 'Failed to encrypt/rotate secrets.' }, { status: 500 });
  }
}
