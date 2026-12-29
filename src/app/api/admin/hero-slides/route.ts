import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const items = await prisma.heroSlide.findMany({
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const title = String(body.title || '').trim();
    const subtitle = String(body.subtitle || '').trim();
    const imageUrl = String(body.imageUrl || '').trim();

    if (!title || !imageUrl) {
      return NextResponse.json({ error: 'Title and image are required.' }, { status: 400 });
    }

    const item = await prisma.heroSlide.create({
      data: {
        title,
        subtitle,
        imageUrl,
        displayOrder: Number(body.displayOrder) || 0,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error('Create hero slide error:', err);
    return NextResponse.json({ error: 'Failed to create hero slide.' }, { status: 500 });
  }
}
