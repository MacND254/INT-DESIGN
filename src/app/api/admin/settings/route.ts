import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { encryptSecret } from '@/lib/crypto';
import { getThemePreset } from '@/lib/themes';

function serializeSettings(settings: any) {
  return {
    ...settings,
    smtpPassEncrypted: undefined,
    tiktokAccessTokenEnc: undefined,
    instagramAccessTokenEnc: undefined,
    facebookAccessTokenEnc: undefined,
    hasSmtpPassword: Boolean(settings.smtpPassEncrypted),
    hasTiktokToken: Boolean(settings.tiktokAccessTokenEnc),
    hasInstagramToken: Boolean(settings.instagramAccessTokenEnc),
    hasFacebookToken: Boolean(settings.facebookAccessTokenEnc),
  };
}

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const settings = await prisma.studioSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default' },
  });

  return NextResponse.json({
    item: serializeSettings(settings),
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
      'tiktokUrl',
      'facebookUrl',
      'instagramAccountId',
      'facebookPageId',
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

    if (body.themePreset !== undefined) {
      data.themePreset = getThemePreset(String(body.themePreset)).id;
    }

    if (body.smtpPort !== undefined) {
      data.smtpPort = Number(body.smtpPort) || 587;
    }
    if (body.smtpSecure !== undefined) {
      data.smtpSecure = Boolean(body.smtpSecure);
    }
    if (body.tiktokAutoPost !== undefined) {
      data.tiktokAutoPost = Boolean(body.tiktokAutoPost);
    }
    if (body.instagramAutoPost !== undefined) {
      data.instagramAutoPost = Boolean(body.instagramAutoPost);
    }
    if (body.facebookAutoPost !== undefined) {
      data.facebookAutoPost = Boolean(body.facebookAutoPost);
    }

    if (body.smtpPassword !== undefined && String(body.smtpPassword).trim() !== '') {
      data.smtpPassEncrypted = encryptSecret(String(body.smtpPassword));
    }
    if (body.tiktokAccessToken !== undefined && String(body.tiktokAccessToken).trim() !== '') {
      data.tiktokAccessTokenEnc = encryptSecret(String(body.tiktokAccessToken));
    }
    if (
      body.instagramAccessToken !== undefined &&
      String(body.instagramAccessToken).trim() !== ''
    ) {
      data.instagramAccessTokenEnc = encryptSecret(String(body.instagramAccessToken));
    }
    if (body.facebookAccessToken !== undefined && String(body.facebookAccessToken).trim() !== '') {
      data.facebookAccessTokenEnc = encryptSecret(String(body.facebookAccessToken));
    }

    const updated = await prisma.studioSettings.upsert({
      where: { id: 'default' },
      update: data,
      create: { id: 'default', ...data },
    });

    return NextResponse.json({
      item: serializeSettings(updated),
    });
  } catch (err) {
    console.error('Update settings error:', err);
    return NextResponse.json({ error: 'Failed to update settings.' }, { status: 500 });
  }
}
