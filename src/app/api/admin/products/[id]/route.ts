import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const priceOnRequest = body.priceOnRequest !== undefined ? Boolean(body.priceOnRequest) : undefined;

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.description !== undefined) data.description = String(body.description).trim();
    if (body.category !== undefined) data.category = String(body.category).trim();
    if (Array.isArray(body.imageUrls)) {
      const cleaned = Array.from(
        new Set(body.imageUrls.map((u: unknown) => String(u || '').trim()).filter(Boolean))
      );
      data.imageUrls = cleaned;
      if (cleaned.length > 0) {
        data.imageUrl = cleaned[0];
      }
    } else if (body.imageUrl !== undefined) {
      const single = String(body.imageUrl).trim();
      data.imageUrl = single;
      if (single) data.imageUrls = [single];
    }
    if (body.currency !== undefined) data.currency = String(body.currency).trim();
    if (body.inStock !== undefined) data.inStock = Boolean(body.inStock);
    if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);
    if (priceOnRequest !== undefined) {
      data.priceOnRequest = priceOnRequest;
      if (priceOnRequest) data.price = null;
    }
    if (body.price !== undefined && !priceOnRequest) {
      data.price = body.price === '' || body.price === null ? null : Number(body.price);
    }

    const updated = await prisma.product.update({
      where: { id: params.id },
      data,
    });

    return NextResponse.json({
      item: { ...updated, price: updated.price !== null ? Number(updated.price) : null },
    });
  } catch (err) {
    console.error('Update product error:', err);
    return NextResponse.json({ error: 'Failed to update product.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    await prisma.product.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete product error:', err);
    return NextResponse.json({ error: 'Failed to delete product.' }, { status: 500 });
  }
}
