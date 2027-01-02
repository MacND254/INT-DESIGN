import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function GET(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action')?.trim() || '';
  const q = searchParams.get('q')?.trim() || '';
  const limit = Math.min(200, Math.max(10, Number(searchParams.get('limit') || 100)));

  const where: Record<string, unknown> = {};
  if (action && action !== 'ALL') {
    where.action = action;
  }
  if (q) {
    where.OR = [
      { actorEmail: { contains: q, mode: 'insensitive' } },
      { action: { contains: q, mode: 'insensitive' } },
      { targetId: { contains: q, mode: 'insensitive' } },
      { ipAddress: { contains: q, mode: 'insensitive' } },
      { metadata: { contains: q, mode: 'insensitive' } },
    ];
  }

  const logs = await prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return NextResponse.json({ items: logs });
}
