import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/auth';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : null;

    const updated = await prisma.$transaction(async (tx) => {
      if (items) {
        await tx.invoiceItem.deleteMany({ where: { invoiceId: params.id } });
      }

      return tx.invoice.update({
        where: { id: params.id },
        data: {
          ...(body.clientName !== undefined && { clientName: String(body.clientName).trim() }),
          ...(body.clientEmail !== undefined && { clientEmail: body.clientEmail ? String(body.clientEmail).trim() : null }),
          ...(body.clientPhone !== undefined && { clientPhone: body.clientPhone ? String(body.clientPhone).trim() : null }),
          ...(body.clientAddress !== undefined && { clientAddress: body.clientAddress ? String(body.clientAddress).trim() : null }),
          ...(body.issueDate !== undefined && { issueDate: new Date(body.issueDate) }),
          ...(body.dueDate !== undefined && { dueDate: body.dueDate ? new Date(body.dueDate) : null }),
          ...(body.status !== undefined && ['DRAFT', 'SENT', 'PAID', 'OVERDUE'].includes(body.status) && { status: body.status }),
          ...(body.taxRate !== undefined && { taxRate: Number(body.taxRate) }),
          ...(body.discount !== undefined && { discount: Number(body.discount) }),
          ...(body.notes !== undefined && { notes: body.notes ? String(body.notes) : null }),
          ...(body.terms !== undefined && { terms: body.terms ? String(body.terms) : null }),
          ...(items && {
            items: {
              create: items.map((item: any, idx: number) => ({
                description: String(item.description || 'Design Service'),
                quantity: Math.max(0, Number(item.quantity ?? 1)),
                unitPrice: Math.max(0, Number(item.unitPrice ?? 0)),
                displayOrder: idx,
              })),
            },
          }),
        },
        include: { items: { orderBy: { displayOrder: 'asc' } } },
      });
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('Update invoice error:', err);
    return NextResponse.json({ error: 'Failed to update invoice.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) return auth.error;

  try {
    await prisma.invoice.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete invoice error:', err);
    return NextResponse.json({ error: 'Failed to delete invoice.' }, { status: 500 });
  }
}
