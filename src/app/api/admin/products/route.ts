import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({
    items: products.map((p) => ({
      ...p,
      price: p.price !== null ? Number(p.price) : null,
    })),
  });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const description = String(body.description || '').trim();
    const category = String(body.category || 'Bespoke').trim();
    const imageUrl = String(body.imageUrl || '').trim();

    if (!name || !description || !imageUrl) {
      return NextResponse.json(
        { error: 'Product name, description, and image are required.' },
        { status: 400 }
      );
    }

    const baseSlug = slugify(name) || `product-${Date.now()}`;
    const existing = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const priceOnRequest = Boolean(body.priceOnRequest);
    const parsedPrice =
      !priceOnRequest && body.price !== undefined && body.price !== null && body.price !== ''
        ? Number(body.price)
        : null;

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        category,
        imageUrl,
        price: parsedPrice,
        currency: String(body.currency || 'KES'),
        priceOnRequest,
        inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
        isFeatured: Boolean(body.isFeatured),
      },
    });

    return NextResponse.json(
      { item: { ...product, price: product.price !== null ? Number(product.price) : null } },
      { status: 201 }
    );
  } catch (err) {
    console.error('Create product error:', err);
    return NextResponse.json({ error: 'Failed to create product.' }, { status: 500 });
  }
}
