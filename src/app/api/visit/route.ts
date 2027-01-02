import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { extractVisitMetadata } from '@/lib/device-parser';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawPath = String(body.path || '/').trim() || '/';
    const path = rawPath.slice(0, 200);
    const meta = extractVisitMetadata(req);

    await prisma.visitorLog.create({
      data: {
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        deviceType: meta.deviceType,
        browser: meta.browser,
        os: meta.os,
        country: meta.country,
        city: meta.city,
        path,
        referer: meta.referer,
        isAdminRoute: path.startsWith('/admin'),
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error('Visit log error:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
