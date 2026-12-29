import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const status = String(body.status || '').toUpperCase();
    if (!['UNREAD', 'READ', 'CONTACTED'].includes(status)) {
      return NextResponse.json({ error: 'Invalid inquiry status.' }, { status: 400 });
    }

    const item = await prisma.inquiry.update({
      where: { id: params.id },
      data: { status: status as 'UNREAD' | 'READ' | 'CONTACTED' },
    });
    return NextResponse.json({ item });
  } catch (err) {
    console.error('Update inquiry error:', err);
    return NextResponse.json({ error: 'Failed to update inquiry.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    await prisma.inquiry.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete inquiry error:', err);
    return NextResponse.json({ error: 'Failed to delete inquiry.' }, { status: 500 });
  }
}
