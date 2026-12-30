import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

const CONSENT_COOKIE_NAME = 'aurelia_cookie_consent';

function parseServerConsent(): {
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
} | null {
  try {
    const raw = cookies().get(CONSENT_COOKIE_NAME)?.value;
    if (!raw) return null;
    const parsed = JSON.parse(decodeURIComponent(raw));
    return {
      functional: Boolean(parsed?.functional),
      analytics: Boolean(parsed?.analytics),
      marketing: Boolean(parsed?.marketing),
    };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body?.type === 'consent_audit') {
      await prisma.consentAudit.create({
        data: {
          functional: Boolean(body.functional),
          analytics: Boolean(body.analytics),
          marketing: Boolean(body.marketing),
        },
      });
      return NextResponse.json({ ok: true });
    }

    const consent = parseServerConsent();
    const eventType = String(body?.eventType || '');
    const allowedTypes = [
      'page_view',
      'category_filter',
      'product_view',
      'whatsapp_click',
      'social_referral',
    ];

    if (!allowedTypes.includes(eventType)) {
      return NextResponse.json({ error: 'Invalid event type.' }, { status: 400 });
    }

    // Server-side consent enforcement under Kenya DPA 2019
    if (eventType === 'social_referral') {
      if (!consent?.marketing) {
        return NextResponse.json({ skipped: true, reason: 'No marketing consent' }, { status: 202 });
      }
    } else if (!consent?.analytics) {
      return NextResponse.json({ skipped: true, reason: 'No analytics consent' }, { status: 202 });
    }

    await prisma.analyticsEvent.create({
      data: {
        visitorId: body.visitorId ? String(body.visitorId).slice(0, 64) : null,
        eventType,
        path: String(body.path || '/').slice(0, 120),
        productId: body.productId ? String(body.productId).slice(0, 64) : null,
        productName: body.productName ? String(body.productName).slice(0, 120) : null,
        category: body.category ? String(body.category).slice(0, 64) : null,
        utmSource: body.utmSource ? String(body.utmSource).slice(0, 64) : null,
        utmMedium: body.utmMedium ? String(body.utmMedium).slice(0, 64) : null,
        utmCampaign: body.utmCampaign ? String(body.utmCampaign).slice(0, 120) : null,
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error('Analytics endpoint error:', err);
    return NextResponse.json({ error: 'Failed to record event.' }, { status: 500 });
  }
}
