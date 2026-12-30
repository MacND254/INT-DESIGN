import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';
import { publishProductToSocials } from '@/lib/social-publish';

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
    const rawUrls: string[] = Array.isArray(body.imageUrls)
      ? body.imageUrls.map((u: unknown) => String(u || '').trim()).filter(Boolean)
      : [];
    const fallbackUrl = String(body.imageUrl || '').trim();
    const imageUrls: string[] =
      rawUrls.length > 0 ? Array.from(new Set(rawUrls)) : fallbackUrl ? [fallbackUrl] : [];
    const imageUrl = imageUrls[0] || '';

    if (!name || !description || !imageUrl) {
      return NextResponse.json(
        { error: 'Product name, description, and at least one image are required.' },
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
        imageUrls,
        price: parsedPrice,
        currency: String(body.currency || 'KES'),
        priceOnRequest,
        inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
        isFeatured: Boolean(body.isFeatured),
      },
    });

    const settings = await prisma.studioSettings.findUnique({ where: { id: 'default' } });
    const socialResults = await publishProductToSocials(
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        category: product.category,
        price: product.price !== null ? Number(product.price) : null,
        currency: product.currency,
        priceOnRequest: product.priceOnRequest,
        imageUrl: product.imageUrl,
        imageUrls: product.imageUrls,
      },
      settings
    );

    return NextResponse.json(
      {
        item: { ...product, price: product.price !== null ? Number(product.price) : null },
        socialResults,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Create product error:', err);
    return NextResponse.json({ error: 'Failed to create product.' }, { status: 500 });
  }
}
