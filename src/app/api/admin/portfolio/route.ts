import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const items = await prisma.portfolioProject.findMany({
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const title = String(body.title || '').trim();
    const category = String(body.category || 'Residential').trim();
    const description = String(body.description || '').trim();
    const imageUrl = String(body.imageUrl || '').trim();

    if (!title || !description || !imageUrl) {
      return NextResponse.json(
        { error: 'Title, description, and image are required.' },
        { status: 400 }
      );
    }

    const item = await prisma.portfolioProject.create({
      data: {
        title,
        category,
        description,
        location: body.location ? String(body.location).trim() : null,
        imageUrl,
        displayOrder: Number(body.displayOrder) || 0,
        isFeatured: Boolean(body.isFeatured),
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error('Create portfolio error:', err);
    return NextResponse.json({ error: 'Failed to create portfolio project.' }, { status: 500 });
  }
}
