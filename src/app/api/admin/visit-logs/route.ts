import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function GET(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const device = searchParams.get('device')?.trim() || '';
  const q = searchParams.get('q')?.trim() || '';
  const limit = Math.min(250, Math.max(10, Number(searchParams.get('limit') || 150)));

  const where: Record<string, unknown> = {};
  if (device && device !== 'ALL') {
    where.deviceType = device;
  }
  if (q) {
    where.OR = [
      { ipAddress: { contains: q, mode: 'insensitive' } },
      { browser: { contains: q, mode: 'insensitive' } },
      { os: { contains: q, mode: 'insensitive' } },
      { path: { contains: q, mode: 'insensitive' } },
      { country: { contains: q, mode: 'insensitive' } },
      { city: { contains: q, mode: 'insensitive' } },
      { userAgent: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [items, totalVisits, mobileVisits, adminVisits, distinctIps] = await Promise.all([
    prisma.visitorLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
    }),
    prisma.visitorLog.count(),
    prisma.visitorLog.count({ where: { deviceType: 'Mobile' } }),
    prisma.visitorLog.count({ where: { isAdminRoute: true } }),
    prisma.visitorLog.findMany({
      distinct: ['ipAddress'],
      select: { ipAddress: true },
    }),
  ]);

  return NextResponse.json({
    items,
    stats: {
      totalVisits,
      uniqueIps: distinctIps.length,
      mobileVisits,
      adminVisits,
    },
  });
}
