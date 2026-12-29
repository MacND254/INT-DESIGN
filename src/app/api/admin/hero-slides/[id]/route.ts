import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const item = await prisma.heroSlide.update({
      where: { id: params.id },
      data: {
        ...(body.title !== undefined && { title: String(body.title).trim() }),
        ...(body.subtitle !== undefined && { subtitle: String(body.subtitle).trim() }),
        ...(body.imageUrl !== undefined && { imageUrl: String(body.imageUrl).trim() }),
        ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
        ...(body.isActive !== undefined && { isActive: Boolean(body.isActive) }),
      },
    });
    return NextResponse.json({ item });
  } catch (err) {
    console.error('Update hero slide error:', err);
    return NextResponse.json({ error: 'Failed to update hero slide.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    await prisma.heroSlide.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete hero slide error:', err);
    return NextResponse.json({ error: 'Failed to delete hero slide.' }, { status: 500 });
  }
}
