import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { encryptSecret } from '@/lib/crypto';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const settings = await prisma.studioSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default' },
  });

  return NextResponse.json({
    item: {
      ...settings,
      smtpPassEncrypted: undefined,
      hasSmtpPassword: Boolean(settings.smtpPassEncrypted),
    },
  });
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};

    const strFields = [
      'studioName',
      'slogan',
      'aboutTitle',
      'aboutStory',
      'aboutImageUrl',
      'contactEmail',
      'contactPhone',
      'whatsappNumber',
      'address',
      'taxPin',
      'currency',
      'logoUrl',
      'pdfAccentColor',
      'pdfTerms',
      'pdfFooterNote',
      'instagramUrl',
      'pinterestUrl',
      'linkedinUrl',
      'smtpHost',
      'smtpUser',
      'smtpFromName',
      'smtpFromEmail',
    ];

    for (const key of strFields) {
      if (body[key] !== undefined) {
        data[key] = String(body[key]);
      }
    }

    if (body.smtpPort !== undefined) {
      data.smtpPort = Number(body.smtpPort) || 587;
    }
    if (body.smtpSecure !== undefined) {
      data.smtpSecure = Boolean(body.smtpSecure);
    }
    if (body.smtpPassword !== undefined && String(body.smtpPassword).trim() !== '') {
      data.smtpPassEncrypted = encryptSecret(String(body.smtpPassword));
    }

    const updated = await prisma.studioSettings.upsert({
      where: { id: 'default' },
      update: data,
      create: { id: 'default', ...data },
    });

    return NextResponse.json({
      item: {
        ...updated,
        smtpPassEncrypted: undefined,
        hasSmtpPassword: Boolean(updated.smtpPassEncrypted),
      },
    });
  } catch (err) {
    console.error('Update settings error:', err);
    return NextResponse.json({ error: 'Failed to update settings.' }, { status: 500 });
  }
}
