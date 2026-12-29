import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const item = await prisma.portfolioProject.update({
      where: { id: params.id },
      data: {
        ...(body.title !== undefined && { title: String(body.title).trim() }),
        ...(body.category !== undefined && { category: String(body.category).trim() }),
        ...(body.description !== undefined && { description: String(body.description).trim() }),
        ...(body.location !== undefined && { location: body.location ? String(body.location).trim() : null }),
        ...(body.imageUrl !== undefined && { imageUrl: String(body.imageUrl).trim() }),
        ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
        ...(body.isFeatured !== undefined && { isFeatured: Boolean(body.isFeatured) }),
      },
    });
    return NextResponse.json({ item });
  } catch (err) {
    console.error('Update portfolio error:', err);
    return NextResponse.json({ error: 'Failed to update portfolio project.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    await prisma.portfolioProject.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete portfolio error:', err);
    return NextResponse.json({ error: 'Failed to delete portfolio project.' }, { status: 500 });
  }
}
