import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const items = await prisma.inquiry.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ items });
}
